"""Second opinion on the generated CO2101 questions, worked out independently of the kit's own code:
subnets with Python's ipaddress module, the rest from the formulae in the module's slides.

    node scripts/test-co2101.mjs --dump gen.json && python scripts/check_co2101.py gen.json
"""
import ipaddress, json, math, sys

def frags(data, mtu):                       # IPv4 fragmentation with a 20-byte header, as in the MTU practice solutions
    if data + 20 <= mtu:
        return [(data, 0, 0)]
    md, out, off = 8 * ((mtu - 20) // 8), [], 0
    while data > 0:
        d = min(md, data); data -= d
        out.append((d, off, 1 if data else 0)); off += d
    return out

def refrag(fr, mtu):
    out = []
    for d, off, mf in fr:
        pieces = frags(d, mtu)
        out += [(pd, off + po, 1 if (pmf or mf) else 0) for pd, po, pmf in pieces]
    return out

seen, n = {}, 0
for q in json.load(open(sys.argv[1], encoding='utf-8')):
    c, right = q['chk'], q['opts'][q['a']]
    k = c['k']; seen[k] = seen.get(k, 0) + 1; n += 1
    def same(expect, got=None):
        got = right if got is None else got
        assert str(expect) == str(got), (k, q['q'], q['sql'], 'expected', expect, 'kit says', got)
    if k in ('net', 'bc', 'range', 'same'):
        net = ipaddress.ip_interface(f"{c['ip']}/{c['p']}").network
        assert q['sql'] == f"{c['ip']}/{c['p']}"
        assert ipaddress.ip_address(c['ip']) not in (net.network_address, net.broadcast_address), ('the given host is not a usable address', q['sql'])
        if k == 'net': same(net.network_address)
        if k == 'bc': same(net.broadcast_address)
        if k == 'range': same(f"{net.network_address + 1} to {net.broadcast_address - 1}")
        if k == 'same':
            inside = [o for o in q['opts'] if ipaddress.ip_address(o) in net]
            assert inside == [right], (q, inside)
            assert right not in (str(net.network_address), str(net.broadcast_address), c['ip'])
    elif k == 'hosts': same(f"{ipaddress.ip_network(f'10.0.0.0/{c['p']}', strict=False).num_addresses - 2}")
    elif k == 'mask': same(ipaddress.ip_network(f"0.0.0.0/{c['p']}").netmask)
    elif k == 'fit':
        p = max(p for p in range(1, 31) if 2 ** (32 - p) - 2 >= c['need']); same(f"/{p}")
    elif k == 'need':
        p = min(p for p in range(25, 31) if len(list(ipaddress.ip_network('10.0.0.0/24').subnets(new_prefix=p))) >= c['need'])
        same(f"/{p}: {2 ** (p - 24)} subnets of {2 ** (32 - p) - 2} hosts")
    elif k == 'subnets': same(len(list(ipaddress.ip_network('192.168.1.0/24').subnets(new_prefix=c['p']))))
    elif k == 'bin': same(format(c['v'], '08b'))
    elif k == 'dec': same(int(c['b'], 2)); assert q['sql'] == c['b']
    elif k == 'maxdata': same(8 * ((c['mtu'] - 20) // 8))
    elif k == 'count': same(len(frags(c['data'], c['mtu'])))
    elif k == 'offset': same(frags(c['data'], c['mtu'])[c['n'] - 1][1] // 8)
    elif k == 'lastlen': same(frags(c['data'], c['mtu'])[-1][0] + 20)
    elif k == 'mfoff':
        d, off, mf = frags(c['data'], c['mtu'])[c['n'] - 1]; same(f"MF = {mf}, offset = {off // 8}")
    elif k == 'two':
        fr = refrag(frags(c['data'], c['m1']), c['m2']); same(len(fr))
        assert sum(d for d, _, _ in fr) == c['data'] and all(d + 20 <= c['m2'] for d, _, _ in fr)
        assert [mf for _, _, mf in fr] == [1] * (len(fr) - 1) + [0] and all(off % 8 == 0 for _, off, _ in fr)
    elif k == 'path':
        w = c['w']; costs = {'A → B → D → E': w['AB'] + w['BD'] + w['DE'], 'A → C → E': w['AC'] + w['CE'],
                             'A → B → C → E': w['AB'] + w['BC'] + w['CE'], 'A → C → B → D → E': w['AC'] + w['BC'] + w['BD'] + w['DE']}
        best = min(costs.values()); assert list(costs.values()).count(best) == 1; same(min(costs, key=costs.get))
    elif k == 'ack': same(c['seq'] + c['len'])
    elif k == 'shake':
        same(f"Seq = {c['y']}, Ack = {c['x'] + 1}" if c['step'] == 2 else f"Seq = {c['x'] + 1}, Ack = {c['y'] + 1}")
    elif k == 'port': same(['System (well-known) port', 'User (registered) port', 'Dynamic (private) port'][0 if c['port'] <= 1023 else 1 if c['port'] <= 49151 else 2])
    elif k == 'status': same({1: 'Informational', 2: 'Success', 3: 'Redirection', 4: 'Client error', 5: 'Server error'}[c['code'] // 100])
    elif k == 'parity':
        ones = c['bits'].count('1'); bit = ones % 2 if c['even'] else 1 - ones % 2; same(c['bits'] + str(bit))
        assert (c['bits'] + str(bit)).count('1') % 2 == (0 if c['even'] else 1)
    elif k == 'rtt': same(f"{round(2 * c['d'] / 200000 * 1000)} ms")
    elif k == 'ping': same(f"{c['ans']:.1f} ms"); assert q['sql'].split(' = ')[1].split('/')[1] == f"{c['ans']:.1f}"
    else: raise SystemExit('no check for ' + k)
print(f"{n} generated questions re-worked independently, {len(seen)} kinds: all agree")
print(' '.join(f"{k}:{v}" for k, v in sorted(seen.items())))
