# Test results

`summary/` contains the compact JMeter Summary Report CSV exports supplied with this project. Each file records per-request and aggregate sample count, response-time statistics, error rate, throughput, network rate, and average response size.

## File mapping


| File                     | Scenario                       |
| ------------------------ | ------------------------------ |
| `1smoke_test.csv`        | Smoke test                     |
| `2load_test.csv`         | Load test                      |
| `3stress_test.csv`       | Stress test                    |
| `4spike_test.csv`        | Spike test                     |
| `5endurance_test.csv`    | Endurance/soak test            |
| `6scalability_test1.csv` | Scalability stage 1: 25 users  |
| `6scalability_test2.csv` | Scalability stage 2: 50 users  |
| `6scalability_test3.csv` | Scalability stage 3: 100 users |
| `6scalability_test4.csv` | Scalability stage 4: 200 users |
| `7capacity_test.csv`     | Capacity test                  |
| `8volume_test.csv`       | Volume test                    |


Raw `.jtl` files and generated HTML dashboards are intentionally excluded from version control by default. 