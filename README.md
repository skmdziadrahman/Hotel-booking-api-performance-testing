# Hotel Booking API Performance Testing

Apache JMeter performance test suite for the public [Restful Booker](https://restful-booker.herokuapp.com/) API. The project exercises a complete booking lifecycle under smoke, load, stress, spike, endurance, scalability, capacity, and volume workloads. Both the compact JMeter Summary Report CSV exports and a full JMeter HTML dashboard report are included for review.

## Test coverage

Each virtual-user iteration follows this API workflow:


| Step | JMeter label               | Method   | Endpoint        |
| ---- | -------------------------- | -------- | --------------- |
| 1    | `GetBookingIds`            | `GET`    | `/booking`      |
| 2    | `CreateBooking`            | `POST`   | `/booking`      |
| 3    | `GetSpecificBooking`       | `GET`    | `/booking/{id}` |
| 4    | `CreateToken`              | `POST`   | `/auth`         |
| 5    | `UpdateBooking`            | `PUT`    | `/booking/{id}` |
| 6    | `GetUpdatedBooking`        | `GET`    | `/booking/{id}` |
| 7    | `PartialUpdateBooking`     | `PATCH`  | `/booking/{id}` |
| 8    | `GetPartialUpdatedBooking` | `GET`    | `/booking/{id}` |
| 9    | `DeleteBooking`            | `DELETE` | `/booking/{id}` |


The plan uses JSON and response assertions to validate status codes, non-empty responses, created resources, authentication tokens, and persisted full/partial updates. Booking inputs are parameterized from a 10-row UTF-8 CSV file. A 1-second constant think time and a 0.5–1.5-second uniform random delay are configured in the plan.

## Workload model

The checked-in plan was created with JMeter 5.6.3 and runs thread groups serially. The configured workloads are:


| Scenario      | Users | Ramp-up | Iterations / duration | Planned requests* |
| ------------- | ----- | ------- | --------------------- | ----------------- |
| Smoke         | 1     | 1 s     | 1 iteration           | 9                 |
| Load          | 20    | 20 s    | 10 iterations         | 1,800             |
| Stress        | 300   | 30 s    | 5 iterations          | 13,500            |
| Spike         | 500   | 2 s     | 1 iteration           | 4,500             |
| Endurance     | 20    | 60 s    | 300 s, continuous     | duration-based    |
| Scalability 1 | 25    | 15 s    | 5 iterations          | 1,125             |
| Scalability 2 | 50    | 30 s    | 5 iterations          | 2,250             |
| Scalability 3 | 100   | 45 s    | 5 iterations          | 4,500             |
| Scalability 4 | 200   | 60 s    | 5 iterations          | 9,000             |
| Capacity      | 150   | 30 s    | 300 s, continuous     | duration-based    |
| Volume        | 50    | 30 s    | 100 iterations        | 45,000            |


 Planned requests assume all nine samplers complete once per iteration. Runtime failures can reduce downstream sample counts.

## Repository structure

```text
.
├── README.md
├── .gitignore
├── Screenshot_1.png
├── Screenshot_2.png
├── test-plan/
│   ├── API_Performance_Testing_Final.jmx
│   ├── booking_data.csv
│   └── API_Performance_Testing_Final.html/    # generated JMeter HTML dashboard
│       ├── index.html
│       ├── statistics.json
│       ├── content/
│       └── sbadmin2-1.0.7/
└── results/
    ├── README.md
    └── summary/
        ├── 1smoke_test.csv
        ├── 2load_test.csv
        ├── ...
        └── 8volume_test.csv
```

Raw `.jtl` files and `jmeter.log` are excluded from version control by `.gitignore`. The HTML dashboard under `test-plan/` is committed so the report can be opened without re-running the suite.

## Prerequisites

- Java 8 or later (use the version supported by your chosen JMeter release)
- Apache JMeter 5.6.3 recommended for compatibility with the checked-in plan

## Running the tests



### Safer interactive workflow

1. Open `test-plan/API_Performance_Testing_Final.jmx` in JMeter.
2. Disable every Thread Group.
3. Enable only the scenario you are authorized to run. Start with **Smoke Test**.
4. Run the test and inspect assertion failures and listeners.

The saved plan contains all 11 thread groups and they are enabled by default. Starting it unchanged launches the complete suite sequentially, including the 300-user stress and 500-user spike tests.

### Non-GUI execution

For load generation, JMeter's non-GUI mode is recommended. Run from the `test-plan` directory so the relative `booking_data.csv` path resolves correctly:

```bash
cd test-plan
jmeter -n -t API_Performance_Testing_Final.jmx -l API_Performance_Testing_Final.jtl
```



### Generating the HTML dashboard

The `API_Performance_Testing_Final.html/` folder in `test-plan/` was generated from the recorded `.jtl` file with:

```bash
cd test-plan
jmeter -g API_Performance_Testing_Final.jtl -o API_Performance_Testing_Final.html
```

JMeter requires the output directory to be empty or absent, so delete or rename it before regenerating. Open `test-plan/API_Performance_Testing_Final.html/index.html` in a browser to view the dashboard (APDEX, statistics, response times, throughput, and over-time graphs).

## Recorded results



### Per-scenario summary (Summary Report CSV exports)

These values come from the `TOTAL` row of each file in `results/summary/`. Response times are in milliseconds and throughput is requests per second.


| Scenario      | Samples | Avg | Min | Max    | Error rate | Throughput |
| ------------- | ------- | --- | --- | ------ | ---------- | ---------- |
| Smoke         | 9       | 423 | 306 | 1,351  | 0.000%     | 2.36       |
| Load          | 1,800   | 358 | 288 | 1,411  | 0.000%     | 12.59      |
| Stress        | 13,500  | 327 | 287 | 1,801  | 0.000%     | 293.08     |
| Spike         | 4,500   | 584 | 303 | 6,678  | 0.000%     | 418.33     |
| Endurance     | 3,610   | 485 | 289 | 8,606  | 1.274%     | 12.07      |
| Scalability 1 | 1,125   | 355 | 304 | 1,716  | 0.000%     | 35.55      |
| Scalability 2 | 2,250   | 676 | 322 | 8,660  | 0.178%     | 38.28      |
| Scalability 3 | 4,500   | 479 | 316 | 15,553 | 0.156%     | 52.24      |
| Scalability 4 | 9,000   | 412 | 324 | 3,548  | 0.000%     | 111.24     |
| Capacity      | 5,076   | 724 | 317 | 20,673 | 5.359%     | 16.90      |
| Volume        | 37,694  | 570 | 24  | 96,682 | 0.761%     | 77.75      |




### Full-suite run (HTML dashboard)

The dashboard covers one end-to-end execution of the complete plan: **90,950 samples, 660 failures (0.73% error rate), 68.65 requests/s**, with an overall APDEX of **0.973** (T = 500 ms, F = 1.5 s).


| Label                    | Samples | Errors | Error % | Avg | Median | 90th pct | 95th pct | 99th pct | Max   | Throughput | APDEX |
| ------------------------ | ------- | ------ | ------- | --- | ------ | -------- | -------- | -------- | ----- | ---------- | ----- |
| **Total**                | 90,950  | 660    | 0.73%   | 308 | 275    | 286      | 290      | 554      | 9,236 | 68.65      | 0.973 |
| CreateBooking            | 10,171  | 4      | 0.04%   | 282 | 272    | 285      | 290      | 978      | 5,310 | 7.72       | 0.993 |
| CreateToken              | 10,147  | 2      | 0.02%   | 282 | 272    | 285      | 293      | 967      | 5,274 | 7.70       | 0.992 |
| DeleteBooking            | 10,021  | 178    | 1.78%   | 282 | 272    | 284      | 289      | 978      | 5,280 | 7.60       | 0.977 |
| GetBookingIds            | 10,180  | 4      | 0.04%   | 498 | 280    | 1,241    | 1,473    | 2,361    | 6,187 | 7.70       | 0.874 |
| GetPartialUpdatedBooking | 10,036  | 158    | 1.57%   | 281 | 272    | 284      | 289      | 965      | 6,249 | 7.61       | 0.979 |
| GetSpecificBooking       | 10,158  | 14     | 0.14%   | 282 | 272    | 285      | 291      | 967      | 5,278 | 7.71       | 0.992 |
| GetUpdatedBooking        | 10,077  | 102    | 1.01%   | 289 | 272    | 285      | 291      | 966      | 6,248 | 7.64       | 0.980 |
| PartialUpdateBooking     | 10,053  | 136    | 1.35%   | 287 | 272    | 284      | 290      | 962      | 5,276 | 7.63       | 0.978 |
| UpdateBooking            | 10,107  | 62     | 0.61%   | 287 | 272    | 285      | 290      | 975      | 9,236 | 7.67       | 0.988 |




### Observations

- The median response time is stable at ~272 ms across every endpoint, so the API's typical behaviour is consistent regardless of the operation.
- `GetBookingIds` is the clear outlier: its average (498 ms) and 90th/95th percentiles (1,241 ms / 1,473 ms) are far above every other label, giving it the worst APDEX (0.874). It also returns by far the most data (298 KB/s of the 350 KB/s total), which is the likely cause — the endpoint returns the full booking-ID list.
- Failures cluster in the second half of the workflow: `DeleteBooking` (1.78%), `GetPartialUpdatedBooking` (1.57%), and `PartialUpdateBooking` (1.35%) fail most, while `CreateToken` and `CreateBooking` are almost error-free. This points to dependency failures — an iteration whose earlier step failed leaves nothing valid for the later steps to act on — rather than an independent defect in DELETE or PATCH.
- Tail latency is much worse than the typical case: the 99th percentile jumps to ~1 s for most labels and maximums reach 5–9 s, so a small share of requests is disproportionately slow.
- Per-scenario, smoke, load, stress, spike, scalability 1, and scalability 4 completed with no recorded errors. The capacity run had the highest error rate (5.359%), with `GetBookingIds` as the main failure hotspot. The endurance run developed a 1.274% error rate over its 300-second duration.
- The four scalability results are not perfectly monotonic, so they should not alone be treated as proof of a capacity limit. Shared-host variability, network conditions, and test-client resources were not captured in the exports.



## Test data and configuration notes

- `booking_data.csv` supplies first name, last name, price, deposit flag, dates, and additional needs.
- The target host is `restful-booker.herokuapp.com` over HTTPS.
- The plan contains Restful Booker demo credentials (`admin` / `password123`) to obtain an authentication token. They are public test credentials, not private project secrets.
- The target domain is repeated in sampler configuration. Before pointing the plan elsewhere, update the HTTP samplers consistently and move any real credentials to JMeter properties, environment-backed configuration, or a secrets manager. Never commit production credentials.
- Results are environment-specific snapshots against a free shared-hosting demo API, not a universal benchmark. Record the execution date, JMeter/Java versions, client hardware, network location, target environment, and acceptance thresholds for future runs.



## Report screenshots

APDEX and requests summary:

![APDEX and Requests Summary](Report_1.png)

Statistics table:

![Statistics](Report_2.png)