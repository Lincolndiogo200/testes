/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 70.41698205551452, "KoPercent": 29.583017944485483};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.6029140409595116, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.5132164236493313, 500, 1500, "02 Painel inicial"], "isController": false}, {"data": [0.6459098983216954, 500, 1500, "04 Médicos ativos"], "isController": false}, {"data": [0.6261950286806883, 500, 1500, "06 Agenda do dia (RNF03)"], "isController": false}, {"data": [0.6044794543799281, 500, 1500, "05 Horários livres (RNF03)"], "isController": false}, {"data": [0.042708333333333334, 500, 1500, "01 Login"], "isController": false}, {"data": [0.6467781155015198, 500, 1500, "03 Notificações não lidas"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 328959, 97316, 29.583017944485483, 890.6668490602152, 0, 34179, 108.0, 1426.9000000000015, 8869.95, 18402.800000000032, 366.0415737075954, 441.71728545996797, 141.0359146647548], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02 Painel inicial", 66319, 19422, 29.285725056167916, 1100.2524465085294, 0, 34172, 249.0, 3495.9000000000015, 5005.0, 22609.49000000008, 73.93801688826852, 209.46424780075122, 27.586129564963755], "isController": false}, {"data": ["04 Médicos ativos", 65304, 19280, 29.523459512434155, 678.3308373147148, 0, 34137, 133.0, 890.9000000000015, 5006.0, 22429.87000000002, 73.15294526187262, 83.15865867293786, 27.108567893719087], "isController": false}, {"data": ["06 Agenda do dia (RNF03)", 64329, 18868, 29.330473037043944, 680.0847673677523, 0, 34136, 149.0, 1321.0, 5005.0, 21780.910000000014, 72.40880940642539, 86.98411029901318, 28.15357840277731], "isController": false}, {"data": ["05 Horários livres (RNF03)", 64807, 19492, 30.076997855169967, 738.6053821346468, 0, 34179, 161.0, 1572.0, 5005.0, 21491.640000000058, 72.785531619539, 37.08935530587679, 30.458630364334784], "isController": false}, {"data": ["01 Login", 2400, 760, 31.666666666666668, 15427.131249999988, 70, 34136, 14145.0, 30030.0, 30032.0, 33104.95, 3.672234692519199, 5.367300631605241, 0.6789898590856441], "isController": false}, {"data": ["03 Notificações não lidas", 65800, 19494, 29.62613981762918, 715.5992401215818, 0, 34128, 133.0, 963.9000000000015, 5839.050000000014, 23693.32000000027, 73.45323997999571, 23.490344881031984, 28.163300792413107], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to localhost:3000 [localhost/127.0.0.1] failed: Connect timed out", 3811, 3.9161083480619836, 1.1585030353326706], "isController": false}, {"data": ["Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 271, 0.2784742488388343, 0.08238108700476351], "isController": false}, {"data": ["401/Unauthorized", 91825, 94.35755682518804, 27.913812967573467], "isController": false}, {"data": ["404/Not Found", 424, 0.43569402770356364, 0.1288914423985968], "isController": false}, {"data": ["Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 985, 1.0121665502075712, 0.29942941217598545], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 328959, 97316, "401/Unauthorized", 91825, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to localhost:3000 [localhost/127.0.0.1] failed: Connect timed out", 3811, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 985, "404/Not Found", 424, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 271], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["02 Painel inicial", 66319, 19422, "401/Unauthorized", 18530, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to localhost:3000 [localhost/127.0.0.1] failed: Connect timed out", 699, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 124, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 69, "", ""], "isController": false}, {"data": ["04 Médicos ativos", 65304, 19280, "401/Unauthorized", 18403, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to localhost:3000 [localhost/127.0.0.1] failed: Connect timed out", 722, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 120, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 35, "", ""], "isController": false}, {"data": ["06 Agenda do dia (RNF03)", 64329, 18868, "401/Unauthorized", 18126, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to localhost:3000 [localhost/127.0.0.1] failed: Connect timed out", 594, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 108, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 40, "", ""], "isController": false}, {"data": ["05 Horários livres (RNF03)", 64807, 19492, "401/Unauthorized", 18277, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to localhost:3000 [localhost/127.0.0.1] failed: Connect timed out", 643, "404/Not Found", 424, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 104, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 44], "isController": false}, {"data": ["01 Login", 2400, 760, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 395, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to localhost:3000 [localhost/127.0.0.1] failed: Connect timed out", 345, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 20, "", "", "", ""], "isController": false}, {"data": ["03 Notificações não lidas", 65800, 19494, "401/Unauthorized", 18489, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to localhost:3000 [localhost/127.0.0.1] failed: Connect timed out", 808, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 134, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 63, "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
