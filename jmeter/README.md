# Testes de carga e stress do MedAgenda (JMeter)

Planos de teste da Parte D (capítulo 3 do projeto), montados conforme o guia da seção 3.6.

## Conteúdo

| Arquivo | O que é |
|---|---|
| `usuarios.csv` | Contas usadas pelos usuários virtuais (passo 4) |
| `carga.jmx` | Teste de carga: 50 usuários, ramp-up de 60 s, 5 minutos, pausa de 1 a 3 s (passo 5) |
| `stress.jmx` | Teste de stress: degraus de 50, 100, 200, 400, 600 e 800 usuários a cada 2 minutos e 3 minutos finais com 50 usuários (passo 9) |
| `stress_estendido.jmx` | Stress além de 800 usuários: 50, 800, 1200, 1600, 2000 e 2400 usuários a cada 2 minutos e 3 minutos finais com 50 (a API não quebrou no roteiro do guia) |
| `resultados/` | Arquivos `.jtl` das execuções de 14/12/2026 (`stress_estendido.jtl.gz` está compactado; descompacte com `gunzip` antes de abrir) |
| `relatorios/carga/`, `relatorios/stress/`, `relatorios/stress_estendido/` | Relatórios HTML gerados pelo JMeter |

## Pré-requisitos

- Java 21 (`java -version`)
- Apache JMeter 5.6.3 em `~/ferramentas/apache-jmeter-5.6.3`
- MedAgenda rodando com `docker compose up --build` (a API responde em `http://localhost:3000/api`)

## Conferir o plano com 1 usuário (passo 6)

1. Abrir o `carga.jmx` na interface do JMeter.
2. Ativar o **View Results Tree** (botão direito → Enable).
3. No Thread Group, colocar 1 usuário e 20 segundos e clicar em Start.
4. Conferir que todas as requisições ficaram verdes.
5. Voltar para 50 usuários e 300 segundos, desativar o View Results Tree e salvar.

## Executar (sempre pelo terminal, sem interface)

Antes de cada execução, restaurar os dados na pasta do MedAgenda:

```
docker compose exec api npm run seed
```

Teste de carga (5 minutos), dentro desta pasta:

```
~/ferramentas/apache-jmeter-5.6.3/bin/jmeter -n -t carga.jmx -l resultados/carga.jtl -f -e -o relatorios/carga -Jjmeter.reportgenerator.overall_granularity=5000
```

Teste de stress (15 minutos). Deixar `docker stats` aberto em outro terminal e tirar um print entre os minutos 10 e 12:

```
~/ferramentas/apache-jmeter-5.6.3/bin/jmeter -n -t stress.jmx -l resultados/stress.jtl -f -e -o relatorios/stress -Jjmeter.reportgenerator.overall_granularity=10000
```

No Windows, trocar o caminho por `C:\ferramentas\apache-jmeter-5.6.3\bin\jmeter.bat` e as barras `/` por `\`.

Stress estendido (15 minutos):

```
~/ferramentas/apache-jmeter-5.6.3/bin/jmeter -n -t stress_estendido.jmx -l resultados/stress_estendido.jtl -f -e -o relatorios/stress_estendido -Jjmeter.reportgenerator.overall_granularity=10000
```

## Relatórios

Abrir `relatorios/carga/index.html` e `relatorios/stress/index.html` no navegador. O RNF03 é atendido quando as linhas **05 Horários livres (RNF03)** e **06 Agenda do dia (RNF03)** da tabela Statistics têm 95th pct abaixo de 800 ms e Error % abaixo de 1%.

## Resultados (14/12/2026)

| Teste | Resultado |
|---|---|
| Carga, 50 usuários | RNF03 atendido: p95 de 7 ms (horários livres) e 8 ms (agenda do dia), 0% de erros |
| Stress, até 800 usuários | Nenhum erro; p95 de 164 ms nos horários livres com 800 usuários; recuperação completa |
| Stress estendido, até 2400 usuários | Ruptura quando 750 usuários entram de uma vez (20,6% de erros); gargalo no login |

Ambiente: máquina virtual Linux com 2 vCPU e 7,8 GB, MongoDB 7.0.14 e API em Node.js 22 sem Docker, com o JMeter na mesma máquina. Os detalhes estão no capítulo 3 do documento da entrega.
