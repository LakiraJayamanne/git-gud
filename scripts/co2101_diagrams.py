"""Draws the diagrams in co2101/index.html as inline SVG and puts each one after its marker comment
(<!--dg:name-->). Run from the repo root after changing a diagram:  python scripts/co2101_diagrams.py
Colours come from the site's theme variables, so the diagrams follow light and dark themes."""
import re

def esc(t): return t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
def box(x, y, w, h, label, cls='b', sub=None):
    mid = y + h / 2 + (0 if sub else 4.5)
    out = f'<rect class="{cls}" x="{x}" y="{y}" width="{w}" height="{h}" rx="6"/><text x="{x + w / 2}" y="{mid - (7 if sub else 0)}" text-anchor="middle">{esc(label)}</text>'
    if sub: out += f'<text class="s" x="{x + w / 2}" y="{mid + 11}" text-anchor="middle">{esc(sub)}</text>'
    return out
def arrow(x1, y1, x2, y2, cls='ln'): return f'<line class="{cls}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" marker-end="url(#ah)"/>'
def text(x, y, t, cls='', anchor='start'): return f'<text class="{cls}" x="{x}" y="{y}" text-anchor="{anchor}">{esc(t)}</text>'
DEFS = '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ah"/></marker></defs>'
def fig(w, h, body, label, caption):
    return (f'<figure class="dg"><svg viewBox="0 0 {w} {h}" role="img" aria-label="{esc(label)}">{DEFS}{body}</svg>'
            f'<figcaption>{caption}</figcaption></figure>')

def sequence(left, right, msgs, label, caption, w=640, notes=()):
    """Two lifelines and labelled arrows between them. msgs: (direction, text) with direction '>' or '<';
    ('-', text) is a note across both."""
    lx, rx, y = 130, w - 130, 64
    body = box(lx - 80, 10, 160, 34, left, 'a') + box(rx - 80, 10, 160, 34, right, 'a')
    rows = ''
    for d, t in msgs:
        if d == '-':
            rows += text(w / 2, y + 4, t, 's', 'middle'); y += 30; continue
        a, b = (lx, rx) if d == '>' else (rx, lx)
        rows += arrow(a, y, b, y, 'ln hot') + text(w / 2, y - 7, t, '', 'middle'); y += 40
    h = y + 4
    body += f'<line class="life" x1="{lx}" y1="44" x2="{lx}" y2="{h - 8}"/><line class="life" x1="{rx}" y1="44" x2="{rx}" y2="{h - 8}"/>' + rows
    return fig(w, h, body, label, caption)

D = {}

# 1. encapsulation
rows = [('Application', 'Data', [('data', 150, 'b')]),
        ('Transport', 'Segment', [('TCP', 60, 'a'), ('data', 150, 'b')]),
        ('Network', 'Packet', [('IP', 60, 'a'), ('TCP', 60, 'b'), ('data', 150, 'b')]),
        ('Data link', 'Frame', [('MAC', 60, 'a'), ('IP', 60, 'b'), ('TCP', 60, 'b'), ('data', 150, 'b'), ('CRC', 50, 'a')])]
body, y = '', 14
for layer, unit, parts in rows:
    body += text(10, y + 21, layer) + text(128, y + 21, unit, 's')
    x = 200 + (4 - len([p for p in parts if p[0] in ('MAC', 'IP', 'TCP')])) * 0   # left-aligned, so each new header visibly goes on the front
    x = 380 - sum(p[1] for p in parts if p[0] in ('MAC', 'IP', 'TCP'))
    for name, wd, cls in parts:
        body += box(x, y, wd, 32, name, cls); x += wd
    y += 44
body += text(10, y + 14, 'Physical') + text(128, y + 14, 'Bits', 's') + text(380, y + 14, '10110010 01101001 11010100 …', 's')
D['encap'] = fig(640, y + 26, body, 'Encapsulation: each layer adds a header in front of what it was given',
                 'Going down the sender\'s stack, each layer puts its own header (shaded) on the front. The data link layer also adds a trailer for error checking.')

# 2. Manchester encoding
bits, cw, x0, hi, lo = '10110', 90, 70, 34, 84
pts, x = [], x0
for b in bits:
    a, c = (hi, lo) if b == '1' else (lo, hi)
    pts += [(x, a), (x + cw / 2, a), (x + cw / 2, c), (x + cw, c)]; x += cw
body = ''.join(f'<line class="grid" x1="{x0 + i * cw}" y1="14" x2="{x0 + i * cw}" y2="104"/>' for i in range(len(bits) + 1))
body += ''.join(text(x0 + i * cw + cw / 2, 124, b, '', 'middle') for i, b in enumerate(bits))
body += text(8, hi + 4, 'high', 's') + text(8, lo + 4, 'low', 's')
body += '<polyline class="wave" points="' + ' '.join(f'{px},{py}' for px, py in pts) + '"/>'
D['manchester'] = fig(560, 134, body, 'Manchester encoding of the bits 1 0 1 1 0',
                      'Every bit has a transition in its middle: a 1 falls from high to low, a 0 rises from low to high.')

# 3. what changes at each router
nodes = [('Host', '132.56.3.2', 'MAC 1'), ('Router 1', 'gateway', 'MAC 30'), ('Router 2', '', ''), ('Server', '128.2.42.54', 'MAC 11')]
xs = [20, 215, 410, 605]; body = ''
for (n, a, m), x in zip(nodes, xs):
    body += box(x, 16, 115, 44, n, 'a', a or None)
for i, lab in enumerate(['frame to MAC 30', 'a new frame', 'frame to MAC 11']):
    body += arrow(xs[i] + 115, 38, xs[i + 1], 38) + text((xs[i] + 115 + xs[i + 1]) / 2, 82, lab, 's', 'middle')
body += '<rect class="band" x="20" y="98" width="700" height="34" rx="6"/>' + text(370, 120, 'IP packet: source 132.56.3.2, destination 128.2.42.54 (never changes)', '', 'middle')
D['hops'] = fig(740, 142, body, 'A packet crossing two routers: the frame is replaced at every hop, the IP packet is not',
                'The frame only lasts one hop: each router throws it away and builds a new one. The IP addresses inside stay the same all the way.')

# 4. network part and host part
W = 640; nw = W * 26 / 32
body = text(0, 18, '142.152.1.77 /26', '') + text(0, 44, '10001110 . 10011000 . 00000001 . 01', 'm') + text(nw + 6, 44, '001101', 'm hot')
body += box(0, 56, nw - 3, 34, 'network part: 26 bits', 'a') + box(nw + 3, 56, W - nw - 3, 34, 'host: 6 bits', 'b')
body += text(0, 114, 'network address: host bits all 0  →  142.152.1.64', 's') + text(0, 134, 'broadcast address: host bits all 1  →  142.152.1.127', 's')
D['split'] = fig(W, 142, body, 'The 32 bits of 142.152.1.77 slash 26, split into 26 network bits and 6 host bits',
                 'The prefix length says how many bits belong to the network. Whatever is left identifies the host.')

# 5. fragmentation
parts = [(976, 0, 1), (976, 122, 1), (976, 244, 1), (72, 366, 0)]; W, x, body = 700, 0, text(0, 16, 'Original payload: 3,000 bytes     MTU 1,000     header 20')
for i, (d, off, mf) in enumerate(parts):
    wd = max(d / 3000 * 600, 96)
    body += box(x, 28, wd - 4, 40, str(d), 'a' if mf == 0 else 'b') + text(x + (wd - 4) / 2, 88, f'offset {off}', 's', 'middle') + text(x + (wd - 4) / 2, 106, f'MF {mf}', 's', 'middle'); x += wd
D['frag'] = fig(700, 116, body, 'A 3000 byte payload cut into fragments of 976, 976, 976 and 72 bytes',
                'Each fragment gets its own 20-byte header. The offset is where its data starts in the original, divided by 8. Only the last has MF = 0.')

# 6. the lecture's graph
P = {'A': (50, 100), 'B': (220, 36), 'C': (220, 164), 'D': (400, 36), 'E': (570, 100)}
E = [('A', 'B', 5, 1), ('A', 'C', 8, 0), ('B', 'C', 4, 0), ('B', 'D', 3, 1), ('C', 'E', 4, 0), ('D', 'E', 3, 1)]
body = ''
for a, b, c, hot in E:
    (x1, y1), (x2, y2) = P[a], P[b]; mx, my = (x1 + x2) / 2, (y1 + y2) / 2
    body += f'<line class="{"edge hot" if hot else "edge"}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/>'
    dx, dy = (14, 4) if x1 == x2 else (0, -9 if my < 100 else 20)
    body += text(mx + dx, my + dy, str(c), '', 'middle')
for n, (x, y) in P.items():
    body += f'<circle class="a" cx="{x}" cy="{y}" r="19"/>' + text(x, y + 5, n, '', 'middle')
D['graph'] = fig(620, 200, body, 'A network of five routers A to E with link costs; the cheapest path from A to E is A, B, D, E',
                 'Routers are nodes and links are edges with costs. The highlighted path A → B → D → E costs 5 + 3 + 3 = 11, the lowest.')

# 7 to 10. sequences
D['handshake'] = sequence('Client', 'Server', [('>', 'SYN   Seq = 100'), ('<', 'SYN-ACK   Seq = 200, Ack = 101'), ('>', 'ACK   Seq = 101, Ack = 201'), ('-', 'connection established')],
    'The TCP three-way handshake', 'Each side tells the other its starting sequence number, and each acknowledges the other\'s number plus one.')
D['dhcp'] = sequence('Client (UDP 68)', 'DHCP server (UDP 67)', [('>', '1. DISCOVER (broadcast)'), ('<', '2. OFFER an address and settings'), ('>', '3. REQUEST that offer'), ('<', '4. ACKNOWLEDGE the lease')],
    'The four DHCP messages: discover, offer, request, acknowledge', 'DORA. After the acknowledgement the client can configure its network.')
D['sockets'] = sequence('TCP client', 'TCP server', [('-', 'server: socket()  bind()  listen()'), ('>', 'connect()   →   accept() returns conn, addr'), ('>', 'sendall(request)   →   conn.recv(1024)'), ('<', 'recv(1024)   ←   conn.sendall(reply)'), ('-', 'both: close()')],
    'The order of socket calls in a TCP exchange', 'The server must be listening before the client connects. The handshake happens inside connect() and accept().', w=700)

# 9. DNS resolution
body = box(10, 86, 110, 40, 'Browser', 'a') + box(220, 86, 130, 40, 'Resolver', 'a', 'checks its cache')
servers = [('Root server', 'refers to .uk', 14), ('.uk TLD server', 'refers onwards', 86), ('Authoritative server', 'gives the address', 158)]
for i, (n, s, y) in enumerate(servers):
    body += box(500, y, 190, 44, n, 'b', s) + arrow(350, 100 + (i - 1) * 6, 500, y + 22, 'ln hot') + text(425, (106 + y + 22) / 2 + (-8 if i == 0 else 14 if i == 2 else -6), str(i + 2), '', 'middle')
body += arrow(120, 98, 220, 98, 'ln hot') + text(170, 90, '1 query', 's', 'middle') + arrow(220, 116, 120, 116, 'ln hot') + text(170, 134, '5 address', 's', 'middle')
D['dns'] = fig(700, 212, body, 'DNS resolution: the browser asks a resolver, which asks a root server, the TLD server and the authoritative server in turn',
               'With nothing cached, the resolver is referred from the root to the TLD server to the authoritative server, then hands the address back. The browser connects using it.')

page = 'co2101/index.html'; s = open(page, encoding='utf-8').read()
for name, svg in D.items():
    pat = re.compile(r'(<!--dg:' + name + r'-->)(<figure class="dg">.*?</figure>)?', re.S)
    assert len(pat.findall(s)) == 1, name
    s = pat.sub(lambda m: m.group(1) + svg, s)
open(page, 'w', encoding='utf-8', newline='').write(s)
print('diagrams drawn:', ', '.join(D))
