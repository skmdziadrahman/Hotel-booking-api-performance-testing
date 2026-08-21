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

    var data = {"OkPercent": 99.27432655305113, "KoPercent": 0.725673446948873};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9725233644859813, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.8737721021611002, 500, 1500, "GetBookingIds"], "isController": false}, {"data": [0.9781657216751218, 500, 1500, "PartialUpdateBooking"], "isController": false}, {"data": [0.9771479892226325, 500, 1500, "DeleteBooking"], "isController": false}, {"data": [0.9928227312948579, 500, 1500, "CreateBooking"], "isController": false}, {"data": [0.9921158963240366, 500, 1500, "CreateToken"], "isController": false}, {"data": [0.9801032053190434, 500, 1500, "GetUpdatedBooking"], "isController": false}, {"data": [0.9917798779287261, 500, 1500, "GetSpecificBooking"], "isController": false}, {"data": [0.9881270406648858, 500, 1500, "UpdateBooking"], "isController": false}, {"data": [0.9792247907532882, 500, 1500, "GetPartialUpdatedBooking"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 90950, 660, 0.725673446948873, 307.90079164375703, 226, 9236, 275.0, 286.0, 290.0, 553.9200000000128, 68.65031739921348, 349.806395413704, 21.78045293429157], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GetBookingIds", 10180, 4, 0.03929273084479371, 497.89440078585767, 230, 6187, 280.0, 1241.0, 1473.0, 2361.380000000001, 7.697530892202809, 298.0779636817185, 1.5906676381680331], "isController": false}, {"data": ["PartialUpdateBooking", 10053, 136, 1.3528300009947278, 286.76952153585984, 226, 5276, 272.0, 284.0, 290.0, 962.4599999999991, 7.626187111265865, 6.784940295481562, 2.8808282976640487], "isController": false}, {"data": ["DeleteBooking", 10021, 178, 1.7762698333499651, 282.3382895918581, 226, 5280, 272.0, 284.0, 289.0, 977.7800000000007, 7.601917737555188, 5.554918368851557, 2.4856212947193943], "isController": false}, {"data": ["CreateBooking", 10171, 4, 0.039327499754203125, 282.2328187985433, 227, 5310, 272.0, 285.0, 290.0, 977.840000000002, 7.715877289406467, 7.101100254297366, 3.927594207468796], "isController": false}, {"data": ["CreateToken", 10147, 2, 0.019710259189908347, 281.59633389179004, 226, 5274, 272.0, 285.0, 293.0, 966.5200000000004, 7.69762964289128, 5.796571756955328, 2.0973033890299484], "isController": false}, {"data": ["GetUpdatedBooking", 10077, 102, 1.0122060136945519, 288.8142304257211, 226, 6248, 272.0, 285.0, 291.0, 966.2199999999993, 7.644416662810447, 6.804419281404351, 1.6559514255335046], "isController": false}, {"data": ["GetSpecificBooking", 10158, 14, 0.1378224059854302, 281.9696790706841, 226, 5278, 272.0, 285.0, 291.0, 967.4099999999999, 7.706026980956448, 6.872623722537132, 1.2860410132291347], "isController": false}, {"data": ["UpdateBooking", 10107, 62, 0.6134362323142376, 286.67092114376317, 227, 9236, 272.0, 285.0, 290.0, 974.8400000000001, 7.667192125102601, 6.829910168701744, 4.3114613491720615], "isController": false}, {"data": ["GetPartialUpdatedBooking", 10036, 158, 1.5743324033479473, 281.27202072538813, 226, 6249, 272.0, 284.0, 289.0, 965.0, 7.613285167445241, 6.770188426626927, 1.649202219684924], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["405/Method Not Allowed", 81, 12.272727272727273, 0.08905992303463442], "isController": false}, {"data": ["403/Forbidden", 295, 44.696969696969695, 0.3243540406816932], "isController": false}, {"data": ["404/Not Found", 274, 41.515151515151516, 0.3012644310060473], "isController": false}, {"data": ["Assertion failed", 10, 1.5151515151515151, 0.010995052226498075], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 90950, 660, "403/Forbidden", 295, "404/Not Found", 274, "405/Method Not Allowed", 81, "Assertion failed", 10, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["GetBookingIds", 10180, 4, "Assertion failed", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["PartialUpdateBooking", 10053, 136, "403/Forbidden", 109, "405/Method Not Allowed", 27, "", "", "", "", "", ""], "isController": false}, {"data": ["DeleteBooking", 10021, 178, "403/Forbidden", 151, "405/Method Not Allowed", 27, "", "", "", "", "", ""], "isController": false}, {"data": ["CreateBooking", 10171, 4, "Assertion failed", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["CreateToken", 10147, 2, "Assertion failed", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GetUpdatedBooking", 10077, 102, "404/Not Found", 102, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GetSpecificBooking", 10158, 14, "404/Not Found", 14, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["UpdateBooking", 10107, 62, "403/Forbidden", 35, "405/Method Not Allowed", 27, "", "", "", "", "", ""], "isController": false}, {"data": ["GetPartialUpdatedBooking", 10036, 158, "404/Not Found", 158, "", "", "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
