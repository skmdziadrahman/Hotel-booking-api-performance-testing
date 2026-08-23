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

The checked-in plan was created with JMeter 5.6.3 and runs thread groups serially. Ten scenarios use the standard JMeter Thread Group; the **Spike Test** uses the `jp@gc - Ultimate Thread Group` from the JMeter Plugins *Custom Thread Groups* package so the spike can be shaped as a stepped ramp instead of a single flat burst.

| Scenario      | Users | Ramp-up | Iterations / duration | Planned requests\* |
| ------------- | ----- | ------- | --------------------- | ------------------ |
| Smoke         | 1     | 1 s     | 1 iteration           | 9                  |
| Load          | 20    | 20 s    | 10 iterations         | 1,800              |
| Stress        | 300   | 30 s    | 5 iterations          | 13,500             |
| Spike         | 1,260 peak (staged) | see schedule below | ~105 s, continuous | duration-based |
| Endurance     | 20    | 60 s    | 300 s, continuous     | duration-based     |
| Scalability 1 | 25    | 15 s    | 5 iterations          | 1,125              |
| Scalability 2 | 50    | 30 s    | 5 iterations          | 2,250              |
| Scalability 3 | 100   | 45 s    | 5 iterations          | 4,500              |
| Scalability 4 | 200   | 60 s    | 5 iterations          | 9,000              |
| Capacity      | 150   | 30 s    | 300 s, continuous     | duration-based     |
| Volume        | 50    | 30 s    | 100 iterations        | 45,000             |

\* Planned requests assume all nine samplers complete once per iteration. Runtime failures and duration-based shutdown can reduce downstream sample counts.

### Spike Test schedule (Ultimate Thread Group)

All six rows share the same timing, so the arrival waves stack into one combined spike of 1,260 concurrent users that is held for a minute and then shut down.

| Start threads | Initial delay | Startup time | Hold load for | Shutdown time |
| ------------- | ------------- | ------------ | ------------- | ------------- |
| 10            | 5 s           | 30 s         | 60 s          | 10 s          |
| 50            | 5 s           | 30 s         | 60 s          | 10 s          |
| 100           | 5 s           | 30 s         | 60 s          | 10 s          |
| 200           | 5 s           | 30 s         | 60 s          | 10 s          |
| 400           | 5 s           | 30 s         | 60 s          | 10 s          |
| 500           | 5 s           | 30 s         | 60 s          | 10 s          |
| **Total**     |               |              |               | **1,260 peak, ~105 s wall clock** |

Loop count is infinite; the schedule, not an iteration count, ends the run.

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
        ├── 4spike_test.csv        # Ultimate Thread Group spike run
        └── 8volume_test.csv
```

Raw `.jtl` files and `jmeter.log` are excluded from version control by `.gitignore`. The HTML dashboard under `test-plan/` is committed so the report can be opened without re-running the suite.

## Prerequisites

- Java 8 or later (use the version supported by your chosen JMeter release)
- Apache JMeter 5.6.3 recommended for compatibility with the checked-in plan
- **JMeter Plugins Manager** with the **Custom Thread Groups** plugin (`jpgc-casutg`) installed. Without it the Spike Test thread group will not load and JMeter reports the plan as invalid.

## Running the tests

### Safer interactive workflow

1. Open `test-plan/API_Performance_Testing_Final.jmx` in JMeter.
2. Disable every Thread Group.
3. Enable only the scenario you are authorized to run. Start with **Smoke Test**.
4. Run the test and inspect assertion failures and listeners.

The saved plan contains all 11 thread groups and they are enabled by default. Starting it unchanged launches the complete suite sequentially, including the 300-user stress run and the 1,260-user spike.

### Non-GUI execution

For load generation, JMeter's non-GUI mode is recommended. Run from the `test-plan` directory so the relative `booking_data.csv` path resolves correctly:

```bash
cd test-plan
jmeter -n -t API_Performance_Testing_Final.jmx -l API_Performance_Testing_Final.jtl
```

At 1,260 concurrent threads the spike scenario is client-bound as much as server-bound. Raise the JVM heap (for example `HEAP="-Xms1g -Xmx4g"`) and check the load generator's file-descriptor and ephemeral-port limits before running it.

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

| Scenario      | Samples | Avg   | Min | Max    | Error rate | Throughput |
| ------------- | ------- | ----- | --- | ------ | ---------- | ---------- |
| Smoke         | 9       | 423   | 306 | 1,351  | 0.000%     | 2.36       |
| Load          | 1,800   | 358   | 288 | 1,411  | 0.000%     | 12.59      |
| Stress        | 13,500  | 327   | 287 | 1,801  | 0.000%     | 293.08     |
| Spike         | 75,691  | 1,168 | 287 | 47,423 | 0.494%     | 710.33     |
| Endurance     | 3,610   | 485   | 289 | 8,606  | 1.274%     | 12.07      |
| Scalability 1 | 1,125   | 355   | 304 | 1,716  | 0.000%     | 35.55      |
| Scalability 2 | 2,250   | 676   | 322 | 8,660  | 0.178%     | 38.28      |
| Scalability 3 | 4,500   | 479   | 316 | 15,553 | 0.156%     | 52.24      |
| Scalability 4 | 9,000   | 412   | 324 | 3,548  | 0.000%     | 111.24     |
| Capacity      | 5,076   | 724   | 317 | 20,673 | 5.359%     | 16.90      |
| Volume        | 37,694  | 570   | 24  | 96,682 | 0.761%     | 77.75      |

The Spike row replaces the earlier 500-user / 2-second flat spike (4,500 samples, 584 ms avg, 0.000% errors, 418.33 req/s). The two are not comparable: the new run is duration-based and roughly 17× larger.

### Spike Test detail (`results/summary/4spike_test.csv`)

1,260 peak users, ~105 s, 75,691 samples, 0.494% errors, 710.33 req/s.

| Label                    | Samples | Avg   | Min | Max    | Std. Dev. | Error % | Throughput | Received KB/s |
| ------------------------ | ------- | ----- | --- | ------ | --------- | ------- | ---------- | ------------- |
| GetBookingIds            | 16,344  | 3,797 | 290 | 47,423 | 2,530.26  | 2.239%  | 153.38     | 8,531.78      |
| CreateBooking            | 7,635   | 417   | 288 | 2,757  | 276.26    | 0.013%  | 78.20      | 72.23         |
| GetSpecificBooking       | 7,570   | 474   | 287 | 6,935  | 370.91    | 0.013%  | 77.89      | 70.36         |
| CreateToken              | 7,500   | 426   | 288 | 3,713  | 303.93    | 0.000%  | 77.21      | 58.21         |
| UpdateBooking            | 7,442   | 435   | 288 | 2,899  | 311.41    | 0.013%  | 76.87      | 68.59         |
| GetUpdatedBooking        | 7,380   | 488   | 288 | 10,496 | 391.04    | 0.027%  | 76.62      | 68.98         |
| PartialUpdateBooking     | 7,328   | 416   | 288 | 3,268  | 275.53    | 0.014%  | 76.16      | 67.97         |
| GetPartialUpdatedBooking | 7,278   | 470   | 288 | 4,278  | 348.47    | 0.014%  | 76.06      | 68.45         |
| DeleteBooking            | 7,214   | 421   | 287 | 3,689  | 293.57    | 0.014%  | 75.54      | 55.23         |
| **TOTAL**                | **75,691** | **1,168** | **287** | **47,423** | **1,835.67** | **0.494%** | **710.33** | **9,012.21** |

### Full-suite run (HTML dashboard)

The dashboard covers one end-to-end execution of the complete plan **before the Spike Test was converted to the Ultimate Thread Group**, so its spike segment reflects the old 500-user flat burst. Regenerate it to include the new schedule.

Totals for that run: **90,950 samples, 660 failures (0.73% error rate), 68.65 requests/s**, with an overall APDEX of **0.973** (T = 500 ms, F = 1.5 s).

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

- The median response time is stable at ~272 ms across every endpoint in the full-suite run, so the API's typical behaviour is consistent regardless of the operation.
- `GetBookingIds` is the clear outlier everywhere, and the spike run makes it unmistakable: 3,797 ms average and a 47.4-second maximum against 416–488 ms averages for every other label. It also accounts for 8,532 KB/s of the 9,012 KB/s total received — the endpoint returns the full booking-ID list, and at 1,260 concurrent users the response payload, not the server logic, is the bottleneck.
- Practically all spike failures are `GetBookingIds` (2.239% of 16,344 samples ≈ 366 of the run's ~374 errors). Every other label stayed at or below 0.027%, so the write path (`POST`/`PUT`/`PATCH`/`DELETE`) held up under the spike far better than the large read.
- The spike aggregate average of 1,168 ms is dominated by `GetBookingIds`; excluding it, the remaining eight labels average ~443 ms — only ~35% above the steady-state baseline despite 1,260 concurrent users.
- Sample counts decay monotonically down the workflow (7,635 → 7,214) because the Ultimate Thread Group's shutdown window cuts iterations mid-sequence. This is expected for a duration-based scenario, not evidence of a failure cascade.
- Note that the Spike thread group currently contains **two** `GetBookingIds` samplers, which is why its sample count is roughly double the others (16,344 vs ~7,500). Remove the duplicate before the next run if a one-per-iteration workflow is intended.
- Tail latency is much worse than the typical case: in the full-suite run the 99th percentile jumps to ~1 s for most labels and maximums reach 5–9 s, so a small share of requests is disproportionately slow.
- Per-scenario, smoke, load, stress, scalability 1, and scalability 4 completed with no recorded errors. The capacity run had the highest error rate (5.359%), again with `GetBookingIds` as the main failure hotspot. The endurance run developed a 1.274% error rate over its 300-second duration.
- The four scalability results are not perfectly monotonic, so they should not alone be treated as proof of a capacity limit. Shared-host variability, network conditions, and test-client resources were not captured in the exports.

## Test data and configuration notes

- `booking_data.csv` supplies first name, last name, price, deposit flag, dates, and additional needs.
- The target host is `restful-booker.herokuapp.com` over HTTPS.
- The plan contains Restful Booker demo credentials (`admin` / `password123`) to obtain an authentication token. They are public test credentials, not private project secrets.
- The Spike Test depends on the `jpgc-casutg` plugin. Anyone cloning this repository must install it before opening or running the plan.
- The target domain is repeated in sampler configuration. Before pointing the plan elsewhere, update the HTTP samplers consistently and move any real credentials to JMeter properties, environment-backed configuration, or a secrets manager. Never commit production credentials.
- Results are environment-specific snapshots against a free shared-hosting demo API, not a universal benchmark. Record the execution date, JMeter/Java versions, client hardware, network location, target environment, and acceptance thresholds for future runs.

## Report screenshots

APDEX and requests summary:

![APDEX and Requests Summary](Report_1.png)

Statistics table:

![Statistics](Report_2.png)
