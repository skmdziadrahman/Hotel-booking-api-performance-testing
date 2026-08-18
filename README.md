# Hotel Booking API Performance Testing

Apache JMeter performance test suite for the public [Restful Booker](https://restful-booker.herokuapp.com/) API. The project exercises a complete booking lifecycle under smoke, load, stress, spike, endurance, scalability, capacity, and volume workloads, with the recorded JMeter Summary Report exports included for review.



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


The plan uses JSON and response assertions to validate status codes, non-empty responses, created resources, authentication tokens, and persisted full/partial updates. Booking inputs are parameterized from a 10-row UTF-8 CSV file. A 1-second constant think time and a 0.5-1.5-second uniform random delay are configured in the plan.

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

## Recorded results

These values come directly from the `TOTAL` row of each included JMeter Summary Report CSV. Response times are in milliseconds and throughput is requests per second.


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




### Observations

- Smoke, load, stress, spike, scalability stage 1, and scalability stage 4 completed with no recorded errors.
- The spike run achieved the highest aggregate throughput (418.33 requests/s), while average response time rose to 584 ms and the maximum reached 6.68 s.
- The endurance run developed a 1.274% aggregate error rate. Errors increased later in the workflow, reaching 3.316% for deletion, and the longest response was 8.61 s.
- The capacity run had the highest aggregate error rate (5.359%). `GetBookingIds` was the main failure hotspot at 24.841%, and `PartialUpdateBooking` produced the run's 20.67-second maximum.
- The volume run recorded 37,694 samples versus 45,000 planned requests, with a 0.761% aggregate error rate and a 96.68-second maximum. Failed or interrupted workflow steps can explain why recorded samples are lower than the theoretical total.
- The four scalability results are not perfectly monotonic, so they should not alone be treated as proof of a capacity limit. Shared-host variability, network conditions, and test-client resources were not captured in the summary exports.

These exports contain average, minimum, maximum, standard deviation, error rate, and throughput—but no percentile metrics. For service-level decisions, retain raw `.jtl` data and evaluate p90, p95, and p99 latency in a controlled environment.

## Repository structure

```text
.
├── README.md
├── .gitignore
├── test-plan/
│   ├── API_Performance_Testing_Final.jmx
│   └── booking_data.csv
└── results/
    ├── README.md
    └── summary/
        ├── 1smoke_test.csv
        ├── 2load_test.csv
        ├── ...
        └── 8volume_test.csv
```



## Prerequisites

- Java 8 or later (use the version supported by your chosen JMeter release)
- Apache JMeter 5.6.3 recommended for compatibility with the checked-in plan

Confirm the installation:

```bash
jmeter --version
```



## Running the tests



### Safer interactive workflow

1. Open `test-plan/API_Performance_Testing_Final.jmx` in JMeter.
2. Disable every Thread Group.
3. Enable only the scenario you are authorized to run. Start with **Smoke Test**.
4. Run the test and inspect assertion failures and listeners.

The saved plan contains all 11 thread groups and they are enabled by default. Starting it unchanged launches the complete suite sequentially, including 300-user stress and 500-user spike tests.

### Non-GUI execution

For load generation, JMeter's non-GUI mode is recommended. First save a copy of the plan with only the intended thread group enabled, then run from the `test-plan` directory so the relative `booking_data.csv` path resolves correctly:

```bash
cd test-plan
jmeter -n -t API_Performance_Testing_Final.jmx \
  -l ../results/raw/smoke.jtl \
  -e -o ../results/html/smoke
```

Choose new output paths for every run; JMeter requires the HTML report directory to be empty or absent. Generated raw and HTML reports are ignored by Git because they can be large. Export the compact Aggregate or Summary Report CSV separately when a result should be retained in `results/summary/`.

## Test data and configuration notes

- `booking_data.csv` supplies first name, last name, price, deposit flag, dates, and additional needs.
- The target host is `restful-booker.herokuapp.com` over HTTPS.
- The plan contains Restful Booker demo credentials (`admin` / `password123`) to obtain an authentication token. They are public test credentials, not private project secrets.
- The target domain is repeated in sampler configuration. Before pointing the plan elsewhere, update the HTTP samplers consistently and move any real credentials to JMeter properties, environment-backed configuration, or a secrets manager. Never commit production credentials.
- Results are environment-specific snapshots, not a universal benchmark of the API. Record the execution date, JMeter/Java versions, client hardware, network location, target environment, and acceptance thresholds for future runs.



