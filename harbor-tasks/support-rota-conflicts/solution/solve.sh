#!/bin/bash
set -e
cat > /workspace/rota.py <<'PY'
import json, csv
from datetime import datetime, timedelta, time, timezone
from zoneinfo import ZoneInfo
agents = {a['id']: a for a in json.load(open('/workspace/agents.json'))}
holidays = json.load(open('/workspace/holidays.json')); country = json.load(open('/workspace/agent_country.json'))
evs = list(csv.DictReader(open('/workspace/calendar.csv', newline='', encoding='utf-8')))
P = lambda s: datetime.fromisoformat(s.replace('Z', '+00:00'))
for e in evs: e['s'] = P(e['start_utc']); e['e'] = P(e['end_utc'])
out = []
# overlap: same agent, non-shift events only
for aid in agents:
    mine = sorted([e for e in evs if e['agent_id'] == aid and e['kind'] != 'shift'], key=lambda x: x['s'])
    for i in range(len(mine)):
        for j in range(i + 1, len(mine)):
            a, b = mine[i], mine[j]
            if a['s'] < b['e'] and b['s'] < a['e']:
                out.append({'type': 'overlap', 'agent_id': aid, 'events': sorted([a['event_id'], b['event_id']])})
def shift_utc_windows(a, day0, days=7):
    tz = ZoneInfo(a['tz']); sh, eh = [time.fromisoformat(x) for x in a['shift']]
    for d in range(days):
        date = (day0 + timedelta(days=d)).date()
        if date.weekday() >= 5: continue
        yield datetime.combine(date, sh, tzinfo=tz).astimezone(timezone.utc), datetime.combine(date, eh, tzinfo=tz).astimezone(timezone.utc)
day0 = min(e['s'] for e in evs).astimezone(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
for e in evs:
    a = agents[e['agent_id']]
    if e['kind'] in ('meeting', 'training'):
        ok = any(ws <= e['s'] and e['e'] <= we for ws, we in shift_utc_windows(a, day0 - timedelta(days=1), 9))
        if not ok: out.append({'type': 'outside_shift', 'agent_id': e['agent_id'], 'event': e['event_id']})
    if e['kind'] == 'shift':
        local_date = e['s'].astimezone(ZoneInfo(a['tz'])).date().isoformat()
        if country.get(e['agent_id']) in holidays.get(local_date, []):
            out.append({'type': 'holiday_shift', 'agent_id': e['agent_id'], 'event': e['event_id']})
# order: agent_id, then start_utc of the primary event
start_of = {e['event_id']: e['s'] for e in evs}
def _key(x):
    ids = x.get('events') if x['type'] == 'overlap' else [x['event']]
    return (x['agent_id'], min(start_of[i] for i in ids))
out.sort(key=_key)
json.dump(out, open('/workspace/conflicts.json', 'w'), indent=2, default=str)
print(json.dumps(out, default=str))
PY
python3 /workspace/rota.py
