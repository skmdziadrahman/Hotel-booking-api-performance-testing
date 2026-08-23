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

    var data = {"OkPercent": 99.14865349815605, "KoPercent": 0.8513465018439478};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8931445609266315, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.4369111665135809, 500, 1500, "GetBookingIds"], "isController": false}, {"data": [0.9687724593934167, 500, 1500, "PartialUpdateBooking"], "isController": false}, {"data": [0.9651776356210922, 500, 1500, "DeleteBooking"], "isController": false}, {"data": [0.9749452258110114, 500, 1500, "CreateBooking"], "isController": false}, {"data": [0.9754264392324093, 500, 1500, "CreateToken"], "isController": false}, {"data": [0.9679117573326649, 500, 1500, "GetUpdatedBooking"], "isController": false}, {"data": [0.9747598284235528, 500, 1500, "GetSpecificBooking"], "isController": false}, {"data": [0.9736973590292648, 500, 1500, "UpdateBooking"], "isController": false}, {"data": [0.9655806242341238, 500, 1500, "GetPartialUpdatedBooking"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 261938, 2230, 0.8513465018439478, 624.6939390237311, 1, 63180, 273.0, 351.0, 1243.7500000000036, 3914.870000000021, 1.8957832223582884, 13.241626213137913, 0.5946406426067534], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GetBookingIds", 38105, 973, 2.553470673140008, 2391.6802519354424, 1, 63180, 2695.5, 7281.9000000000015, 9174.95, 13822.0, 0.2757903374472282, 11.85143075886232, 0.057630704587514785], "isController": false}, {"data": ["PartialUpdateBooking", 27828, 259, 0.9307172631881558, 323.2582650567787, 1, 5408, 302.0, 359.0, 601.0, 1111.9700000000048, 0.2014154902785107, 0.17944115666590893, 0.07611759243335607], "isController": false}, {"data": ["DeleteBooking", 27669, 331, 1.1962846506921103, 322.0786801113162, 1, 5280, 302.0, 362.0, 660.9500000000007, 1157.9900000000016, 0.2002647020358493, 0.14640074964982627, 0.06551874410325981], "isController": false}, {"data": ["CreateBooking", 28298, 15, 0.05300727966640752, 325.34362852498316, 1, 5310, 302.0, 367.0, 752.9500000000007, 1207.9800000000032, 0.20481720690359492, 0.18874816309679304, 0.10440777486738054], "isController": false}, {"data": ["CreateToken", 28140, 16, 0.05685856432125089, 322.45390902629526, 1, 5300, 302.0, 366.0, 728.9500000000007, 1146.9800000000032, 0.20367366788265298, 0.1535828278615879, 0.055471426089420704], "isController": false}, {"data": ["GetUpdatedBooking", 27923, 192, 0.6876052000143251, 327.73960534326415, 1, 8502, 302.0, 363.0, 749.0, 1211.0, 0.20210307491327603, 0.18013445386477092, 0.043815322137322636], "isController": false}, {"data": ["GetSpecificBooking", 28209, 29, 0.10280406962316992, 322.78085008330595, 1, 5763, 302.0, 360.0, 729.9500000000007, 1125.9800000000032, 0.20417306467200824, 0.18242352792868796, 0.03410849601920065], "isController": false}, {"data": ["UpdateBooking", 28020, 111, 0.3961456102783726, 323.10381870092766, 1, 9236, 302.0, 361.0, 639.8500000000022, 1137.9700000000048, 0.20280513373185483, 0.18088340493107294, 0.11405672543459307], "isController": false}, {"data": ["GetPartialUpdatedBooking", 27746, 304, 1.095653427521084, 324.3092698046563, 1, 6337, 302.0, 368.0, 747.0, 1164.9900000000016, 0.20082199934433564, 0.17883592380379723, 0.04354031022761124], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Test failed: code expected to equal /\\n\\n****** received  : [[[304]]]\\n\\n****** comparison: [[[200]]]\\n\\n/", 1, 0.04484304932735426, 3.8176973176858644E-4], "isController": false}, {"data": ["The operation lasted too long: It took 2,233 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 0.04484304932735426, 3.8176973176858644E-4], "isController": false}, {"data": ["The operation lasted too long: It took 2,657 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 0.04484304932735426, 3.8176973176858644E-4], "isController": false}, {"data": ["The operation lasted too long: It took 3,997 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 0.04484304932735426, 3.8176973176858644E-4], "isController": false}, {"data": ["Expected to find an object with property ['firstname'] in path $ but found 'net.minidev.json.JSONArray'. This is not a json object according to the JsonProvider: 'com.jayway.jsonpath.spi.json.JsonSmartJsonProvider'.", 1, 0.04484304932735426, 3.8176973176858644E-4], "isController": false}, {"data": ["The operation lasted too long: It took 2,679 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 0.04484304932735426, 3.8176973176858644E-4], "isController": false}, {"data": ["403/Forbidden", 533, 23.90134529147982, 0.2034832670326566], "isController": false}, {"data": ["404/Not Found", 491, 22.017937219730943, 0.18744893829837594], "isController": false}, {"data": ["Assertion failed", 1020, 45.73991031390135, 0.3894051264039582], "isController": false}, {"data": ["The operation lasted too long: It took 2,009 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, 0.04484304932735426, 3.8176973176858644E-4], "isController": false}, {"data": ["503/Service Unavailable", 1, 0.04484304932735426, 3.8176973176858644E-4], "isController": false}, {"data": ["Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 21, 0.9417040358744395, 0.008017164367140315], "isController": false}, {"data": ["Non HTTP response code: java.net.SocketException/Non HTTP response message: Network is unreachable: connect", 18, 0.8071748878923767, 0.006871855171834557], "isController": false}, {"data": ["405/Method Not Allowed", 138, 6.188340807174888, 0.05268422298406493], "isController": false}, {"data": ["Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 1, 0.04484304932735426, 3.8176973176858644E-4], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 261938, 2230, "Assertion failed", 1020, "403/Forbidden", 533, "404/Not Found", 491, "405/Method Not Allowed", 138, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 21], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["GetBookingIds", 38105, 973, "Assertion failed", 970, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 1, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Network is unreachable: connect", 1, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 1, "", ""], "isController": false}, {"data": ["PartialUpdateBooking", 27828, 259, "403/Forbidden", 198, "405/Method Not Allowed", 46, "Assertion failed", 11, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 2, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Network is unreachable: connect", 2], "isController": false}, {"data": ["DeleteBooking", 27669, 331, "403/Forbidden", 278, "405/Method Not Allowed", 46, "The operation lasted too long: It took 2,233 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 2,657 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1, "The operation lasted too long: It took 3,997 milliseconds, but should not have lasted longer than 2,000 milliseconds.", 1], "isController": false}, {"data": ["CreateBooking", 28298, 15, "Assertion failed", 13, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 1, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Network is unreachable: connect", 1, "", "", "", ""], "isController": false}, {"data": ["CreateToken", 28140, 16, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 6, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Network is unreachable: connect", 5, "Assertion failed", 5, "", "", "", ""], "isController": false}, {"data": ["GetUpdatedBooking", 27923, 192, "404/Not Found", 178, "Assertion failed", 8, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Network is unreachable: connect", 3, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 2, "Test failed: code expected to equal /\\n\\n****** received  : [[[304]]]\\n\\n****** comparison: [[[200]]]\\n\\n/", 1], "isController": false}, {"data": ["GetSpecificBooking", 28209, 29, "404/Not Found", 24, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 2, "Expected to find an object with property ['firstname'] in path $ but found 'net.minidev.json.JSONArray'. This is not a json object according to the JsonProvider: 'com.jayway.jsonpath.spi.json.JsonSmartJsonProvider'.", 1, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Network is unreachable: connect", 1, "Assertion failed", 1], "isController": false}, {"data": ["UpdateBooking", 28020, 111, "403/Forbidden", 57, "405/Method Not Allowed", 46, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 4, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Network is unreachable: connect", 3, "503/Service Unavailable", 1], "isController": false}, {"data": ["GetPartialUpdatedBooking", 27746, 304, "404/Not Found", 289, "Assertion failed", 12, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 2, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Network is unreachable: connect", 1, "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
