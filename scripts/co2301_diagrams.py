# python scripts/co2301_diagrams.py : draws the diagrams in co2301/index.html, after each <!--dg:name--> marker.
# Re-run after editing the notes; it replaces whatever figure follows a marker.
import re
AH = '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah" d="M0 0L10 5L0 10z"/></marker></defs>'
def fig(w, h, label, body, cap):
    return f'<figure class="dg"><svg viewBox="0 0 {w} {h}" role="img" aria-label="{label}">{AH}{body}</svg><figcaption>{cap}</figcaption></figure>'
def box(x, y, w, h, text, cls='b', sub=None):
    t = f'<rect class="{cls}" x="{x}" y="{y}" width="{w}" height="{h}" rx="8"/>'
    if sub: return t + f'<text x="{x+w/2}" y="{y+h/2-3}" text-anchor="middle">{text}</text><text class="s" x="{x+w/2}" y="{y+h/2+14}" text-anchor="middle">{sub}</text>'
    return t + f'<text x="{x+w/2}" y="{y+h/2+5}" text-anchor="middle">{text}</text>'
def line(x1, y1, x2, y2, hot=False):
    return f'<line class="ln{" hot" if hot else ""}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" marker-end="url(#ah)"/>'
def chain(items, per_row, w=150, h=52, gap=26, label='', cap='', hot=()):
    # numbered boxes left to right, wrapping onto rows; items are (text, sub)
    out, rows = '', -(-len(items) // per_row)
    for i, (t, sub) in enumerate(items):
        r, c = divmod(i, per_row); x, y = 4 + c * (w + gap), 4 + r * (h + 22)
        out += box(x, y, w, h, t, 'a' if i in hot else 'b', sub)
        if c < per_row - 1 and i < len(items) - 1: out += line(x + w + 3, y + h / 2, x + w + gap - 3, y + h / 2)
    return fig(8 + per_row * w + (per_row - 1) * gap, 8 + rows * h + (rows - 1) * 22, label, out, cap)

def plain(x1, y1, x2, y2): return f'<line class="ln" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/>'

def triangle():
    out = '<polygon class="a" points="210,16 50,216 370,216"/>'
    out += '<text x="118" y="112" text-anchor="end">Cost</text><text class="s" x="118" y="129" text-anchor="end">budget</text>'
    out += '<text x="302" y="112">Time</text><text class="s" x="302" y="129">deadline</text>'
    out += '<text x="210" y="238" text-anchor="middle">Scope</text><text class="s" x="210" y="255" text-anchor="middle">specification</text>'
    out += '<text class="hot" x="210" y="160" text-anchor="middle">Quality</text>'
    return fig(420, 262, 'The project triangle: cost, time and scope on the sides, quality in the middle', out,
               'The project (iron) triangle. Stretch one side and the others must move. Refuse to move them and quality, in the middle, drops.').replace('<svg ', '<svg style="max-width:400px" ', 1)

def wbs():
    # the lecture's "Simple Work Breakdown Structure": project, tasks, sub tasks, work packages
    out = box(250, 4, 140, 36, 'Project', 'a')
    for x, t in ((10, 'Task 1'), (235, 'Task 2'), (460, 'Task 3')):
        out += plain(320, 40, x + 85, 76) + box(x, 76, 170, 36, t)
    for x, t in ((10, 'Sub task 1.1'), (190, 'Sub task 1.2')):
        out += plain(95, 112, x + 80, 148) + box(x, 148, 160, 36, t)
    for x, t in ((10, 'Work package 1.1.1'), (220, 'Work package 1.1.2')):
        out += plain(90, 184, x + 95, 220) + box(x, 220, 190, 36, t, 'band')
    out += '<text class="s" x="430" y="243">Lowest level = work packages</text>'
    return fig(640, 262, 'A work breakdown structure: project, tasks, sub tasks, work packages', out,
               'The lecture\u2019s simple work breakdown structure: project, tasks, sub tasks, then work packages. The number shows the parent.')

def gantt():
    tasks, out = [('Design', 1, 3, 1), ('Build', 3, 7, 1), ('Test', 6, 9, 0), ('Deploy', 9, 10, 0)], ''
    for w in range(1, 11):
        x = 110 + (w - 1) * 50
        out += f'<text class="s" x="{x+25}" y="16" text-anchor="middle">{w}</text><line class="grid" x1="{x}" y1="24" x2="{x}" y2="{28+len(tasks)*34}"/>'
    out += f'<line class="grid" x1="610" y1="24" x2="610" y2="{28+len(tasks)*34}"/>'
    for i, (t, a, b, done) in enumerate(tasks):
        y = 30 + i * 34
        out += f'<text x="100" y="{y+18}" text-anchor="end">{t}</text><rect class="{"a" if done else "b"}" x="{110+(a-1)*50}" y="{y}" width="{(b-a+1)*50}" height="26" rx="6"/>'
    out += f'<text class="s" x="110" y="{30+len(tasks)*34+18}">Weeks along the top. Highlighted bars: work done so far.</text>'
    return fig(620, 30 + len(tasks) * 34 + 26, 'A Gantt chart: four activities as bars against ten weeks', out,
               'A Gantt chart: activity against time. It shows when, and progress, but not dependencies on its own. (Illustrative.)')

def evm():
    rows, out = [('PV planned', 240000, 'b'), ('EV earned', 187500, 'a'), ('AC actual', 223000, 'b')], ''
    sc = 480 / 300000
    out += f'<line class="life" x1="{110+480}" y1="4" x2="{110+480}" y2="124"/><text class="s" x="{110+480}" y="140" text-anchor="end">Budget £300,000</text>'
    for i, (t, v, c) in enumerate(rows):
        y = 8 + i * 38
        out += f'<text x="100" y="{y+19}" text-anchor="end">{t}</text><rect class="{c}" x="110" y="{y}" width="{v*sc}" height="28" rx="6"/><text class="s" x="{110+v*sc-8}" y="{y+19}" text-anchor="end">£{v:,}</text>'
    out += '<text x="110" y="164">SV = EV − PV = −£52,500</text><text class="s" x="330" y="164">EV shorter than PV: behind schedule</text>'
    out += '<text x="110" y="186">CV = EV − AC = −£35,500</text><text class="s" x="330" y="186">EV shorter than AC: over budget</text>'
    return fig(640, 194, 'Worked example at day 8: planned value 240,000, earned value 187,500, actual cost 223,000', out,
               'The worked example at day 8. Earned value is the bar to compare the other two against.')

def network():
    # Lecture 7's worked example. Each box: ES | t | EF on top, the activity, LS | float | LF below.
    acts = {'A': (150, 20, 0, 6, 6, 0, 6), 'B': (150, 190, 0, 8, 8, 2, 10), 'C': (350, 20, 6, 11, 17, 6, 17), 'D': (350, 190, 8, 7, 15, 10, 17), 'E': (550, 105, 17, 5, 22, 17, 22)}
    W, H, out = 132, 84, ''
    def node(k):
        x, y, es, t, ef, ls, lf = acts[k]; crit = ls == es
        s = f'<rect class="{"a" if crit else "b"}" x="{x}" y="{y}" width="{W}" height="{H}" rx="8"/>'
        s += f'<line class="grid" x1="{x}" y1="{y+28}" x2="{x+W}" y2="{y+28}"/><line class="grid" x1="{x}" y1="{y+56}" x2="{x+W}" y2="{y+56}"/>'
        for i, v in enumerate((es, t, ef)): s += f'<text class="s" x="{x+22+i*44}" y="{y+19}" text-anchor="middle">{v}</text>'
        s += f'<text class="{"hot" if crit else ""}" x="{x+W/2}" y="{y+47}" text-anchor="middle">{k}</text>'
        for i, v in enumerate((ls, ls - es, lf)): s += f'<text class="s" x="{x+22+i*44}" y="{y+75}" text-anchor="middle">{v}</text>'
        return s
    def edge(a, b, hot=False):
        ax, ay = (60, 147) if a == 'S' else (acts[a][0] + W, acts[a][1] + H / 2)
        bx, by = (742, 147) if b == 'F' else (acts[b][0], acts[b][1] + H / 2)
        return line(ax + 3, ay, bx - 3, by, hot)
    out += box(4, 127, 56, 40, 'Start') + box(742, 127, 62, 40, 'Finish', 'a', None)
    for a, b, hot in [('S', 'A', 1), ('S', 'B', 0), ('A', 'C', 1), ('A', 'D', 0), ('B', 'D', 0), ('C', 'E', 1), ('D', 'E', 0), ('E', 'F', 1)]: out += edge(a, b, hot)
    out += ''.join(node(k) for k in acts)
    out += '<text class="s" x="4" y="296">Top row: ES · t · EF      Bottom row: LS · float · LF      Highlighted: the critical path A → C → E, 22 weeks</text>'
    return fig(808, 304, 'Network diagram for the lecture example: critical path A, C, E, 22 weeks', out,
               'Forward pass (top rows): D starts at 8, the larger of A’s 6 and B’s 8. Backward pass (bottom rows): A must finish by 6, the smaller of C’s 6 and D’s 10.')

def matrix():
    rows, cols, out = ['High', 'Medium', 'Low'], ['Low', 'Medium', 'High'], ''
    level = [['Medium', 'High', 'High'], ['Low', 'Medium', 'High'], ['Low', 'Low', 'Medium']]
    for r in range(3):
        out += f'<text class="s" x="96" y="{4+r*48+29}" text-anchor="end">{rows[r]}</text>'
        for c in range(3):
            v = level[r][c]; out += box(104 + c * 124, 4 + r * 48, 120, 44, v, 'a' if v == 'High' else 'band' if v == 'Medium' else 'b')
    for c in range(3): out += f'<text class="s" x="{164+c*124}" y="166" text-anchor="middle">{cols[c]}</text>'
    out += '<text x="290" y="188" text-anchor="middle">Impact if it happens</text><text x="14" y="80" transform="rotate(-90 14 80)" text-anchor="middle">Probability</text>'
    return fig(480, 196, 'Probability and impact matrix: severity rises with both', out, 'Rate each risk high, medium or low on both. The severity comes from the two together. (A typical layout; the lecture’s chart plots the same two axes.)')

DG = {
 'test': chain([('Temporary?', 'has an end'), ('One-off?', 'not repeated'), ('Delivers results?', 'product, service'), ('Not small?', 'real effort'), ('Project', 'four yeses')], 5, w=140, gap=22, hot=(4,),
               label='Four questions that decide whether something is a project', cap='Four yeses make a project. Any no: it is an operation, or an activity if it is just too small.'),
 'triangle': triangle(),
 'stars': chain([('Situation', 'the context'), ('Task', 'your job in it'), ('Action', 'what you did'), ('Results', 'what happened'), ('Self-reflection', 'what you learned')], 5, w=140, gap=22,
                label='STARS: situation, task, action, results, self-reflection', cap='STARS, the structure for describing an experience.'),
 'govern': chain([('Sponsor', 'direction, resources, benefits'), ('Project manager', 'day-to-day delivery'), ('Project team', 'does the work')], 3, w=226, gap=26, hot=(0,),
                 label='Sponsor, then project manager, then project team', cap='The sponsor is senior management and sits above the project manager, who runs the project day to day.'),
 'wbs': wbs(),
 'gantt': gantt(),
 'evm': evm(),
 'phases': chain([('1 Initiating', 'aims, objectives'), ('2 Planning', 'design, budget'), ('3 Execution', 'build deliverables'), ('4 Closing', 'sponsor signs off')], 4, w=160, gap=22,
                 label='The four project phases: initiating, planning, execution, closing', cap='The four project phases, in order.'),
 'tuckman': chain([('1 Forming', 'meet'), ('2 Storming', 'clash'), ('3 Norming', 'settle'), ('4 Performing', 'deliver'), ('5 Adjourning', 'wrap up')], 5, w=132, gap=22,
                  label='Tuckman: forming, storming, norming, performing, adjourning', cap='Tuckman’s five stages of team development, in order.'),
 'network': network(),
 'matrix': matrix(),
 'sdlc': chain([('1 Feasibility', 'can it be done?'), ('2 Requirements', 'what is wanted'), ('3 Design', 'logical, physical'), ('4 Implementation', 'write the code'),
                ('5 Test', 'unit to UAT'), ('6 Deploy', 'go live'), ('7 Maintenance', 'fixes, patches')], 4, w=160, gap=22,
               label='The seven stages of the software development lifecycle', cap='The software development lifecycle. In waterfall each stage must finish before the next begins.'),
 'scrum': chain([('Product backlog', 'everything wanted'), ('Sprint planning', 'choose the work'), ('Sprint backlog', 'this sprint’s work'), ('Sprint', '1 to 4 weeks'),
                 ('Review + retro', 'end of sprint'), ('Finished work', 'delivered')], 3, w=180, gap=26, hot=(3,),
                label='Scrum: product backlog, sprint planning, sprint backlog, sprint, review and retrospective, finished work',
                cap='Scrum. Roles: product owner, scrum master, team. Inside the sprint, a daily stand-up every 24 hours.'),
}
p = 'co2301/index.html'; s = open(p, encoding='utf-8').read()
for name, svg in DG.items():
    pat = re.compile(r'<!--dg:' + name + r'-->(<figure class="dg">.*?</figure>)?', re.S)
    assert len(pat.findall(s)) == 1, name
    s = pat.sub(lambda m: f'<!--dg:{name}-->{svg}', s)
open(p, 'w', encoding='utf-8', newline='').write(s)
print('diagrams drawn:', ', '.join(DG))
