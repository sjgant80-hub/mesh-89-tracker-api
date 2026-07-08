# @ai-native-solutions/mesh-89-tracker-api

HTTP proxy in front of the [mesh-89-tracker SDK](https://github.com/sjgant80-hub/mesh-89-tracker-sdk).

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Liveness probe |
| GET | `/identity` | Ensure + return Ed25519 identity `{ did, pubkey, algo }` |
| POST | `/identity` | Rotate identity |
| POST | `/offer` | Create a WebRTC offer bundle. Body: `{ peer_id? }`. Returns `{ offer_bundle, peer_id }` |
| POST | `/answer` | Accept a peer offer bundle. Body: `{ bundle }`. Returns `{ answer, peer_id }` |
| GET | `/peers` | List peers + latency + connected count + next milestone |
| GET | `/milestones` | The 10 Fibonacci targets toward 89 |

## Run — Node

```bash
npm install
npm start
# → http://localhost:8089
```

## Run — Docker

```bash
docker build -t mesh-89-tracker-api .
docker run -p 8089:8089 mesh-89-tracker-api
```

## Run — docker-compose

```bash
docker compose up -d
```

## Curl examples

```bash
curl http://localhost:8089/identity
curl -X POST http://localhost:8089/offer -H 'content-type: application/json' -d '{"peer_id":"bob"}'
curl -X POST http://localhost:8089/answer -H 'content-type: application/json' -d '{"bundle":"<offer_bundle>"}'
curl http://localhost:8089/peers
```

## License

MIT · AI-Native Solutions
