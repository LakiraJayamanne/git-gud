// GCSE Mathematics, AQA (8300), for the summer 2027 papers. Built for one Year 11 first, so it starts with the
// crossover grades (3 to 6) that are on both tiers; questions marked hard lean towards Higher.
// Most of the kit is generators: fresh numbers every time, wrong options that are the usual mistakes, and the
// working written out step by step. scripts/test-gcse-maths.mjs re-works every generated answer a second way.
const KIT={id:'gcse-maths',title:'GCSE Maths (AQA)',drillName:'Practice drill',
  weeks:[['Number',['num']],['Algebra',['alg']],['Ratio and proportion',['ratio']],['Geometry and measures',['geo']],['Probability',['prob']],['Statistics',['stat']]],
  drillIntro:'Freshly generated every time, so you cannot learn the answers: only the method. Work each one out on paper first, then pick. Read the working underneath even when you get it right.',
  mockNote:'A mixed paper in the same six areas as the real AQA papers. The real exam is three papers of 1 hour 30 minutes (Paper 1 without a calculator, Papers 2 and 3 with one), 80 marks each, and you write your working. Here you pick or type an answer, so use paper for your working. The bars at the end show which areas lost you the most marks: that is what to revise next.',
  typeHint:'No options this time: work it out and type the answer. Fractions as 3/4, money as 45 or £45.00, rounded answers to the accuracy the question asks for.',
  mockSize:[30,45,15,22], mockOrdered:true,
  mock:full=>{ const rank=q=>level==='easy'?(q.hard?1:0):tough()?(q.hard?0:1):0;
    const by=(t,n)=>shuf(BANK.filter(q=>q.topic===t)).sort((a,b)=>rank(a)-rank(b)).slice(0,n), g=genSet;
    return full
      ?[...by('num',2),...g('num',5),...by('alg',1),...g('alg',5),...by('ratio',1),...g('ratio',5),...by('geo',2),...g('geo',4),...by('prob',1),...g('prob',1),...by('stat',1),...g('stat',2)]
      :[...by('num',1),...g('num',3),...g('alg',3),...g('ratio',3),...by('geo',1),...g('geo',2),...g('prob',1),...g('stat',1)] }};
const TOPICS={num:'Number',alg:'Algebra',ratio:'Ratio, proportion and rates of change',geo:'Geometry and measures',prob:'Probability',stat:'Statistics'};
const SECTION_TOPIC={1:'num',2:'alg',3:'ratio',4:'geo',5:'prob',6:'stat'};   // keyed by the number that starts each section's heading

/* ---------- question bank: facts and the usual traps ---------- */
const BANK=[];
const M=(topic,q,opts,a,why,x)=>BANK.push({t:'mc',topic,q,opts,a,why,...x});
const X=(topic,q,opts,a,why,x)=>BANK.push({t:'multi',topic,q,opts,a,why,...x});
const P=(topic,q,pairs,why,x)=>BANK.push({t:'match',topic,q,pairs,why,...x});
const HARD={hard:true};

// Number
M('num','Which of these is a prime number?',['21','27','29','33'],2,'29 has no factors other than 1 and itself. 21 = 3 × 7, 27 = 3 × 9, 33 = 3 × 11.');
M('num','Is 1 a prime number?',['Yes: it divides only by itself','No: a prime has exactly two factors, and 1 has one','Yes: it is the first prime','No: it is even'],1,'A prime has exactly two different factors, 1 and itself. 1 has only one factor. The first prime is 2.');
M('num','What is the value of 5⁰?',['0','1','5','It is undefined'],1,'Anything (except 0) to the power 0 is 1.');
M('num','What is 2⁻³?',['−8','−6','1/8','1/6'],2,'A negative power means "one over": 2⁻³ = 1/2³ = 1/8. It does not make the answer negative.',HARD);
M('num','Which is the correct order, smallest first?',['0.3, 0.25, 0.205','0.205, 0.25, 0.3','0.25, 0.205, 0.3','0.205, 0.3, 0.25'],1,'Write them to the same number of decimal places: 0.205, 0.250, 0.300.');
M('num','What is 0.6 as a fraction in its simplest form?',['6/100','1/6','3/5','6/10'],2,'0.6 = 6/10 = 3/5. 6/10 is right but not simplest.');
M('num','Which fraction is the same as 12.5%?',['1/12','1/8','1/5','2/25'],1,'12.5% is half of 25%, and 25% is 1/4, so it is 1/8.');
M('num','To divide by a fraction you…',['divide the tops and the bottoms','flip the second fraction and multiply','flip the first fraction and multiply','find a common denominator and divide the tops'],1,'Keep, change, flip: keep the first fraction, change ÷ to ×, flip the second.');
M('num','Which of these is written in standard form?',['45 × 10³','0.45 × 10⁵','4.5 × 10⁴','4.5 × 100⁴'],2,'Standard form is A × 10ⁿ where A is at least 1 and less than 10.');
M('num','What does "product" mean?',['The answer to an addition','The answer to a subtraction','The answer to a multiplication','The answer to a division'],2,'Product = multiply. Sum = add. Difference = subtract. Quotient = divide.');
M('num','√50 lies between which two whole numbers?',['5 and 6','6 and 7','7 and 8','24 and 26'],2,'7² = 49 and 8² = 64, and 50 is between them, so √50 is between 7 and 8. It is not 25: that is halving.');
M('num','A length is 8.4 cm to 1 decimal place. What is its lower bound?',['8.3 cm','8.35 cm','8.39 cm','8.4 cm'],1,'Go half of the rounding unit either side: 0.1 ÷ 2 = 0.05, so 8.35 ≤ length < 8.45.',HARD);
P('num','Match each word to an example.',[['Square number','49'],['Cube number','27'],['Prime number','31'],['Multiple of 6','42']],'7² = 49, 3³ = 27, 31 is prime, 6 × 7 = 42.');
X('num','Which of these are equal to one half?',['0.5','50%','4/8','0.05','5%'],[0,1,2],'0.5, 50% and 4/8 are all one half. 0.05 is 5%, which is one twentieth.');

// Algebra
M('alg','Simplify 3a + 2b − a + 4b.',['2a + 6b','4a + 6b','8ab','3a + 6b'],0,'Collect like terms: 3a − a = 2a, 2b + 4b = 6b. Unlike terms cannot be joined into 8ab.');
M('alg','In y = 3x − 2, what is the gradient?',['−2','2','3','3x'],2,'y = mx + c: m is the gradient (3), c is where it crosses the y-axis (−2).');
M('alg','Where does the line y = 2x + 5 cross the y-axis?',['(5, 0)','(0, 5)','(2, 0)','(0, 2)'],1,'It crosses the y-axis where x = 0, so y = 5: the point (0, 5).');
M('alg','Which line is parallel to y = 4x − 1?',['y = −4x + 1','y = 4x + 7','y = x − 4','y = ¼x − 1'],1,'Parallel lines have the same gradient. Only y = 4x + 7 has gradient 4.');
M('alg','What is x × x?',['2x','x²','x','2x²'],1,'x × x = x². x + x = 2x. Mixing these up is one of the most common ways to lose marks.');
M('alg','Factorise fully: 6x + 9.',['3(2x + 3)','6(x + 9)','3(2x + 9)','9(6x + 1)'],0,'The biggest number that goes into both 6 and 9 is 3: 3 × 2x = 6x and 3 × 3 = 9.');
M('alg','Factorise x² − 25.',['(x − 5)²','(x − 5)(x + 5)','x(x − 25)','(x − 25)(x + 1)'],1,'Difference of two squares: a² − b² = (a − b)(a + b).',HARD);
M('alg','Which sequence is geometric?',['3, 6, 9, 12','1, 4, 9, 16','2, 6, 18, 54','1, 1, 2, 3, 5'],2,'Geometric = multiply by the same number each time (here × 3). 3, 6, 9 is arithmetic (add 3), 1, 4, 9 is the square numbers, 1, 1, 2, 3, 5 is Fibonacci.');
M('alg','When you multiply or divide both sides of an inequality by a negative number, you…',['leave the sign alone','flip the inequality sign','change it to an equals sign','cannot do it'],1,'−2x < 6 becomes x > −3. The sign flips.',HARD);
M('alg','Which of these is an expression, not an equation?',['3x + 2 = 11','y = 2x','5a − 7','x² = 16'],2,'An expression has no equals sign.');
M('alg','Solve x² = 49.',['x = 7 only','x = 7 or x = −7','x = 24.5','x = −7 only'],1,'Both 7 × 7 and (−7) × (−7) give 49. Forgetting the negative answer loses a mark.');
P('alg','Match the words to the algebra.',[['5 more than x','x + 5'],['5 less than x','x − 5'],['x multiplied by 5','5x'],['x divided by 5','x/5']],'"Less than" is the one that catches people: 5 less than x is x − 5, not 5 − x.');

// Ratio, proportion and rates of change
M('ratio','Simplify the ratio 18 : 24.',['9 : 12','3 : 4','4 : 3','6 : 8'],1,'Divide both by the highest common factor, 6. 9 : 12 and 6 : 8 are equal ratios but not fully simplified.');
M('ratio','The ratio of boys to girls is 2 : 3. What fraction of the class are boys?',['2/3','2/5','3/5','1/2'],1,'There are 2 + 3 = 5 parts in total, and boys are 2 of them: 2/5. The trap is 2/3.');
M('ratio','Which multiplier increases an amount by 15%?',['0.15','1.5','1.15','15'],2,'100% + 15% = 115% = 1.15.');
M('ratio','Which multiplier decreases an amount by 15%?',['0.15','0.85','1.15','−0.15'],1,'100% − 15% = 85% = 0.85.');
M('ratio','speed = ?',['distance × time','distance ÷ time','time ÷ distance','distance + time'],1,'Speed = distance ÷ time. The units tell you: km per hour is km ÷ hours.');
M('ratio','density = ?',['mass × volume','volume ÷ mass','mass ÷ volume','mass + volume'],2,'Density = mass ÷ volume. Units like g/cm³ say grams ÷ cm³.');
M('ratio','How many minutes is 0.25 hours?',['25','15','4','2.5'],1,'0.25 × 60 = 15 minutes. An hour has 60 minutes, not 100.');
M('ratio','y is directly proportional to x. When x doubles, y…',['halves','stays the same','doubles','goes up by 2'],2,'Direct proportion: y = kx. Double x and y doubles too.');
M('ratio','y is inversely proportional to x. When x doubles, y…',['halves','doubles','stays the same','goes down by 2'],0,'Inverse proportion: y = k/x. Double x and y halves.',HARD);
M('ratio','How many cm² are in 1 m²?',['100','1,000','10,000','1,000,000'],2,'1 m = 100 cm, so 1 m² = 100 × 100 = 10,000 cm².',HARD);
P('ratio','Match each percentage to its fraction.',[['10%','1/10'],['25%','1/4'],['20%','1/5'],['75%','3/4']],'Learn these: they make non-calculator percentages quick.');

// Geometry and measures
M('geo','Area of a circle = ?',['πd','2πr','πr²','πd²'],2,'Area = πr². Circumference = πd = 2πr.');
M('geo','Circumference of a circle = ?',['πr²','πd','πr','2πd'],1,'Circumference = πd, the same as 2πr.');
M('geo','Angles in a triangle add up to…',['90°','180°','270°','360°'],1,'Triangle 180°. Quadrilateral 360°. Angles on a straight line 180°. Angles round a point 360°.');
M('geo','Angles in a quadrilateral add up to…',['180°','270°','360°','540°'],2,'Any four-sided shape: 360°.');
M('geo','On parallel lines, alternate angles are…',['equal','supplementary (add to 180°)','complementary (add to 90°)','always 90°'],0,'Alternate angles (the Z shape) are equal. Corresponding angles (the F shape) are equal. Co-interior angles (the C shape) add to 180°.');
M('geo','On parallel lines, co-interior (allied) angles…',['are equal','add up to 180°','add up to 90°','add up to 360°'],1,'Co-interior angles sit inside the C shape and add up to 180°.');
M('geo','Which statement of Pythagoras\' theorem is right, where c is the longest side?',['a + b = c','a² + b² = c²','a² − b² = c²','2a + 2b = c²'],1,'a² + b² = c², in a right-angled triangle only, with c the hypotenuse (opposite the right angle).');
M('geo','In SOH CAH TOA, tan θ = ?',['opposite ÷ hypotenuse','adjacent ÷ hypotenuse','opposite ÷ adjacent','adjacent ÷ opposite'],2,'Sin = Opp/Hyp, Cos = Adj/Hyp, Tan = Opp/Adj.');
M('geo','What is the exact value of sin 30°?',['1/2','√3/2','1','√2/2'],0,'sin 30° = 1/2. cos 60° = 1/2 as well. These exact values must be learned.',HARD);
M('geo','The exterior angles of any polygon add up to…',['180°','360°','540°','it depends on the number of sides'],1,'Always 360°. So each exterior angle of a regular polygon is 360° ÷ number of sides.');
M('geo','Area of a trapezium = ?',['½ × base × height','½(a + b) × h','(a + b) × h','a × b × h'],1,'Add the two parallel sides, halve, multiply by the distance between them.');
M('geo','Volume of a prism = ?',['area of cross-section × length','base × height','perimeter × length','½ × base × height'],0,'Any prism, including a cylinder: area of the end face × length.');
M('geo','A shape is enlarged by scale factor 3. Its area is multiplied by…',['3','6','9','27'],2,'Lengths × 3, areas × 3² = 9, volumes × 3³ = 27.',HARD);
P('geo','Match each transformation to what describes it.',[['Translation','a vector'],['Reflection','a mirror line'],['Rotation','a centre, an angle and a direction'],['Enlargement','a centre and a scale factor']],'To describe a transformation fully you must give every piece of information listed here.');
X('geo','Which of these are needed to describe a rotation fully?',['The angle','The direction','The centre of rotation','The scale factor','The mirror line'],[0,1,2],'Rotation: centre, angle, direction (clockwise or anticlockwise). Missing any one loses a mark.');

// Probability
M('prob','All the probabilities of the possible outcomes add up to…',['0','0.5','1','100'],2,'They add to 1 (or 100%). So P(not A) = 1 − P(A).');
M('prob','A fair dice is rolled. What is the probability of a number greater than 4?',['1/6','1/3','1/2','2/3'],1,'Greater than 4 means 5 or 6: 2 outcomes out of 6 = 1/3. "Greater than 4" does not include 4.');
M('prob','For two independent events, P(A and B) = ?',['P(A) + P(B)','P(A) × P(B)','P(A) − P(B)','P(A) ÷ P(B)'],1,'AND means multiply (along the branches of a tree). OR, for outcomes that cannot happen together, means add.');
M('prob','Which of these cannot be a probability?',['0','0.07','3/4','1.2'],3,'A probability is from 0 (impossible) to 1 (certain). 1.2 is bigger than 1.');
M('prob','Relative frequency is…',['what theory says should happen','number of successes ÷ number of trials','always exactly the theoretical probability','the number of trials'],1,'It is an estimate from an experiment. More trials make it a better estimate.');
M('prob','A coin lands heads 5 times in a row. The probability the next throw is heads is…',['less than 1/2: tails is "due"','1/2','more than 1/2: it is on a run','1/32'],1,'Each throw is independent. The coin has no memory.');

// Statistics
M('stat','Which average is affected most by one very large value?',['Mean','Median','Mode','None of them'],0,'The mean uses every value, so an outlier drags it. The median is the better average when there is an outlier.');
M('stat','The range tells you about…',['the average','the most common value','how spread out the data is','the middle value'],2,'Range = largest − smallest. It measures spread, and it is not an average.');
M('stat','To find the median you must first…',['add the values','put the values in order','find the most common value','divide by the number of values'],1,'Order first, then take the middle one. For an even number of values, halfway between the middle two.');
M('stat','In a pie chart, the angles add up to…',['100°','180°','360°','the total frequency'],2,'360°. Angle for a group = its frequency ÷ total × 360.');
M('stat','On a scatter graph the points go downhill from left to right. This is…',['positive correlation','negative correlation','no correlation','a line of best fit'],1,'As one goes up the other goes down: negative correlation.');
M('stat','For grouped data, the mean you work out is an estimate because…',['you rounded the answer','you used the midpoints, not the real values','the groups are unequal','the mode is unknown'],1,'You do not know the actual values inside each group, so the midpoint stands in for them.',HARD);
P('stat','Match each measure to how you find it.',[['Mean','add them all, divide by how many'],['Median','the middle one when in order'],['Mode','the most common'],['Range','largest minus smallest']],'Mean, median and mode are averages. Range is spread.');

/* ---------- flashcards ---------- */
const CARDS=[
['num','Prime number','Exactly two factors: 1 and itself. 2, 3, 5, 7, 11, 13, 17, 19, 23, 29… (1 is not prime; 2 is the only even one.)'],
['num','HCF and LCM','HCF: the biggest number that divides into both. LCM: the smallest number both divide into. LCM is never smaller than either number; HCF is never bigger.'],
['num','BIDMAS','Brackets, Indices, Division and Multiplication, Addition and Subtraction. Multiply before you add: 2 + 3 × 4 = 14.'],
['num','Index laws','aᵐ × aⁿ = aᵐ⁺ⁿ.  aᵐ ÷ aⁿ = aᵐ⁻ⁿ.  (aᵐ)ⁿ = aᵐⁿ.  a⁰ = 1.  a⁻ⁿ = 1/aⁿ.'],
['num','Standard form','A × 10ⁿ with 1 ≤ A < 10. Big numbers: positive n. Small numbers (0.00…): negative n.'],
['num','Adding fractions','Make the denominators the same first. Never add the bottoms.'],
['num','Multiplying and dividing fractions','Multiply: tops × tops, bottoms × bottoms. Divide: flip the second and multiply.'],
['num','Significant figures','Start counting at the first digit that is not zero. Keep the size of the number: 38,472 to 2 s.f. is 38,000, not 38.'],
['num','Fraction ↔ decimal ↔ percentage','1/2 = 0.5 = 50%.  1/4 = 0.25 = 25%.  3/4 = 0.75 = 75%.  1/5 = 0.2 = 20%.  1/10 = 0.1 = 10%.  1/8 = 0.125 = 12.5%.  1/3 = 0.333… = 33.3…%.'],
['num','Two negatives','Minus a minus is a plus: 5 − (−3) = 8. Negative × negative = positive. Negative × positive = negative.'],
['alg','Expand double brackets','FOIL: First, Outside, Inside, Last. (x + 3)(x + 5) = x² + 5x + 3x + 15 = x² + 8x + 15.'],
['alg','Factorise x² + bx + c','Find two numbers that MULTIPLY to c and ADD to b. x² + 7x + 12 = (x + 3)(x + 4).'],
['alg','Solving equations','Do the same to both sides. Undo in reverse order: get rid of the + or − first, then the × or ÷.'],
['alg','y = mx + c','m = gradient (how steep). c = y-intercept (where it crosses the y-axis).'],
['alg','Gradient','Change in y ÷ change in x. "Rise over run". Downhill left to right = negative.'],
['alg','nth term of a linear sequence','The difference goes in front of n. Then adjust: nth term of 5, 8, 11, 14 is 3n + 2 (3 × 1 = 3, need 5, so + 2).'],
['alg','Inequality symbols','< less than.  > greater than.  ≤ less than or equal.  ≥ greater than or equal. Number line: open circle for < and >, filled circle for ≤ and ≥.'],
['alg','Simultaneous equations','Make one letter match, add or subtract to remove it, solve, then substitute back to find the other.'],
['alg','Difference of two squares','a² − b² = (a − b)(a + b).'],
['ratio','Sharing in a ratio','Add the parts. Divide the total by that. Multiply by each part.'],
['ratio','Percentage of an amount','10% = ÷ 10. 5% = half of 10%. 1% = ÷ 100. Build the rest from these.'],
['ratio','Percentage multiplier','Increase by 20%: × 1.20. Decrease by 20%: × 0.80.'],
['ratio','Reverse percentage','Divide by the multiplier. After a 20% rise the price is £60: original = 60 ÷ 1.2 = £50. (Not 20% off £60.)'],
['ratio','Percentage change','change ÷ ORIGINAL × 100.'],
['ratio','Speed, distance, time','speed = distance ÷ time.  distance = speed × time.  time = distance ÷ speed. Turn minutes into hours by ÷ 60.'],
['ratio','Density','density = mass ÷ volume.  mass = density × volume.  volume = mass ÷ density.'],
['ratio','Compound interest','amount × multiplierⁿ. £500 at 3% for 2 years: 500 × 1.03².'],
['geo','Area formulas','Rectangle l × w.  Triangle ½ × b × h.  Parallelogram b × h.  Trapezium ½(a + b)h.  Circle πr².'],
['geo','Circle words','Radius: centre to edge. Diameter: edge to edge through the centre (2 × radius). Circumference: all the way round (πd).'],
['geo','Volume formulas','Cuboid l × w × h.  Prism: area of cross-section × length.  Cylinder πr²h.'],
['geo','Angle facts','Straight line 180°. Round a point 360°. Triangle 180°. Quadrilateral 360°. Vertically opposite angles are equal.'],
['geo','Parallel line angles','Alternate (Z): equal. Corresponding (F): equal. Co-interior (C): add to 180°.'],
['geo','Polygons','Sum of interior angles = (n − 2) × 180°. Exterior angles add to 360°. Regular polygon: exterior = 360° ÷ n, interior = 180° − exterior.'],
['geo','Pythagoras','a² + b² = c². Longest side: square, add, square root. Shorter side: square, SUBTRACT, square root.'],
['geo','SOH CAH TOA','sin = opp ÷ hyp.  cos = adj ÷ hyp.  tan = opp ÷ adj. Label the sides from the angle you are using.'],
['geo','Exact trig values','sin 30° = ½, sin 45° = √2/2, sin 60° = √3/2.  cos 30° = √3/2, cos 45° = √2/2, cos 60° = ½.  tan 30° = √3/3, tan 45° = 1, tan 60° = √3.'],
['prob','Probability scale','0 = impossible, 1 = certain. All outcomes add to 1. P(not A) = 1 − P(A).'],
['prob','AND and OR','AND: multiply (along the branches). OR: add (down the ends of the branches).'],
['prob','Expected number','probability × number of trials.'],
['prob','Without replacement','The second fraction changes: one fewer on top (if the same colour) and one fewer on the bottom.'],
['stat','Mean, median, mode, range','Mean: total ÷ how many. Median: middle when ordered. Mode: most common. Range: biggest − smallest.'],
['stat','Mean from a frequency table','Multiply each value by its frequency, add those up, divide by the TOTAL FREQUENCY (not the number of rows).'],
['stat','Correlation','Positive: both go up together. Negative: one up, one down. None: no pattern. Correlation does not prove one causes the other.'],
];

/* ---------- generators ---------- */
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a), lcm=(a,b)=>a*b/gcd(a,b);
const nz=(lo,hi)=>{ let v; do v=rnd(lo,hi); while(!v); return v };
const sgn=n=>n<0?'−'+Math.abs(n):String(n);                                   // a number with a proper minus sign
const fr=(n,d)=>{ const g=gcd(n,d)||1; n/=g; d/=g; if(d<0){n=-n;d=-d} return d===1?sgn(n):`${sgn(n)}/${d}` };
const SUP={'-':'⁻',0:'⁰',1:'¹',2:'²',3:'³',4:'⁴',5:'⁵',6:'⁶',7:'⁷',8:'⁸',9:'⁹'}, sup=n=>String(n).split('').map(c=>SUP[c]).join('');
const dp=(v,n=1)=>String(+v.toFixed(n)), pounds=v=>'£'+(Number.isInteger(v)?v:v.toFixed(2));
const thou=s=>String(s).replace(/\B(?=(\d{3})+$)/g,',');
const lin=(a,b,v='x')=>{ const head=(a===1?'':a===-1?'−':sgn(a))+v; return b===0?head:`${head} ${b<0?'−':'+'} ${Math.abs(b)}` };
const quad=(p,q)=>'x²'+(p?` ${p<0?'−':'+'} ${Math.abs(p)===1?'':Math.abs(p)}x`:'')+(q?` ${q<0?'−':'+'} ${Math.abs(q)}`:'');
const brk=a=>`(x ${a<0?'−':'+'} ${Math.abs(a)})`;
const par=n=>n<0?`(${sgn(n)})`:String(n);                                     // a negative in brackets, for working
// four options from the right answer and the usual wrong ones, compared as they will be shown
const numQ=(ans,wrongs,fmt=String)=>{ const seen=new Set([fmt(ans)]), w=shuf(wrongs.filter(x=>Number.isFinite(x))).filter(x=>!seen.has(fmt(x))&&seen.add(fmt(x))).slice(0,3); if(w.length<3) return null;
  const all=[ans,...w].sort((x,y)=>x-y); return {opts:all.map(fmt),a:all.indexOf(ans)} };
const strQ=(ans,wrongs)=>{ const w=[...new Set(wrongs.filter(x=>x&&x!==ans))]; if(w.length<3) return null;
  const all=shuf([ans,...shuf(w).slice(0,3)]); return {opts:all,a:all.indexOf(ans)} };
// what a typed answer accepts; the first is the one shown. A minus as − or -, with or without the unit.
const tN=(n,pre='',suf='')=>{ const s=String(+(+n).toFixed(2)), out=[];
  for(const b of (n<0?[s.replace('-','−'),s]:[s])) out.push(pre+b+suf,b,pre+b,b+suf,b+suf.trim());
  if(pre==='£'&&!Number.isInteger(+n)) out.unshift('£'+(+n).toFixed(2),(+n).toFixed(2));
  return [...new Set(out)] };
const tS=(...forms)=>[...new Set(forms.flatMap(f=>[f,f.replace(/−/g,'-'),f.replace(/ /g,''),f.replace(/−/g,'-').replace(/ /g,'')]))];
const NAMES=['Amir','Beth','Chloe','Dev','Ella','Femi','Grace','Hassan','Isla','Jay','Kofi','Leah','Maya','Noah','Priya','Sam'];
const two=()=>shuf(NAMES).slice(0,2);
const TRIPLES=[[3,4,5],[5,12,13],[8,15,17],[7,24,25],[6,8,10],[9,12,15],[12,16,20],[10,24,26],[20,21,29],[9,40,41],[15,20,25]];
const rad=d=>d*Math.PI/180;
const int=v=>Number.isInteger(v)?v:NaN;

const GENS=[
 // ---- number ----
 ['num',()=>{ const d=pick([3,4,5,6,8,10]), n=pick([...Array(d-2)].map((_,i)=>i+2).filter(k=>gcd(k,d)===1)), part=rnd(4,30), amt=d*part, ans=n*part;
   const o=numQ(ans,[part,(d-n)*part,amt-n,ans+part,amt*n,int(amt/n)]);
   return o&&{q:`Work out ${n}/${d} of ${amt}.`,...o,typed:tN(ans),chk:{k:'fracOf',n,d,amt,ans},
     why:`Divide by the bottom, multiply by the top. ${amt} ÷ ${d} = ${part} (that is 1/${d}). ${part} × ${n} = ${ans}.`} }],
 ['num',()=>{ const p=pick([5,15,20,35,45,60,65,85]), amt=20*rnd(2,25), ans=p*amt/100, ten=amt/10;
   const o=numQ(ans,[ans*10,amt-ans,ans+ten/2,ans-ten/2,ten,amt-p].filter(v=>v>0));
   const steps=[]; let left=p; if(left>=50){steps.push(`50% = half = ${amt/2}`); left-=50} const tens=Math.floor(left/10); if(tens){steps.push(`${tens*10}% = ${tens} × ${ten} = ${tens*ten}`); left-=tens*10} if(left===5) steps.push(`5% = half of 10% = ${ten/2}`);
   return o&&{q:`Without a calculator, work out ${p}% of ${amt}.`,...o,typed:tN(ans),chk:{k:'pctOf',p,amt,ans},
     why:`Start from 10%: ${amt} ÷ 10 = ${ten}. Then build ${p}%: ${steps.join(', ')}. ${steps.length>1?`Add them: ${ans}.`:`So ${ans}.`}`} }],
 ['num',()=>{ const price=20*rnd(3,30), p=pick([10,15,20,25,30,40]), up=Math.random()<.5, ch=price*p/100, ans=up?price+ch:price-ch, mult=(100+(up?p:-p))/100;
   const o=numQ(ans,[ch,up?price-ch:price+ch,up?price+p:price-p,ans+price/20,ans-price/20].filter(v=>v>0),pounds);
   return o&&{q:`A coat costs £${price}. Its price is ${up?'increased':'reduced'} by ${p}%. What is the new price?`,...o,typed:tN(ans,'£'),chk:{k:'pctChange',price,p,up,ans},
     why:`${p}% of £${price} = £${ch}. ${up?'Increase, so add':'Reduction, so subtract'}: £${price} ${up?'+':'−'} £${ch} = ${pounds(ans)}. With a calculator: ${price} × ${mult} = ${ans}. The trap is stopping at £${ch}, which is only the change.`} }],
 ['num',()=>{ const orig=20*rnd(3,30), p=pick([10,20,25,40,50,60]), up=Math.random()<.5, pc=100+(up?p:-p), now=orig*pc/100, mult=pc/100;
   const o=numQ(orig,[now*(200-pc)/100,up?now-p:now+p,now*p/100,orig+20,orig-20].filter(v=>v>0),pounds);
   return o&&{q:`After a ${p}% ${up?'increase':'reduction'}, a bike costs £${now}. What did it cost before?`,...o,hard:true,typed:tN(orig,'£'),chk:{k:'reverse',now,p,up,ans:orig},
     why:`£${now} is ${pc}% of the original, so original × ${mult} = ${now}. Undo it by dividing: ${now} ÷ ${mult} = £${orig}. The trap is taking ${p}% of £${now}: that ${p}% would be of the wrong amount.`} }],
 ['num',()=>{ const d1=rnd(1,9), d2=rnd(1,9), e=pick([-5,-4,-3,-2,3,4,5,6,7]), D=`${d1}${d2}`;
   const big=k=>thou(D+'0'.repeat(k)), small=k=>'0.'+'0'.repeat(k)+D, plain=e>0?big(e-1):small(-e-1), sf=k=>`${d1}.${d2} × 10${sup(k)}`, ans=sf(e), to=Math.random()<.5;
   const o=to?strQ(ans,[sf(e+1),sf(e-1),sf(-e),`${D} × 10${sup(e-1)}`])
     :strQ(plain,[e>0?big(e):small(-e),e>1?big(e-2):e<-1?small(-e-2):'',e>0?small(e-1):big(-e-1),`${d1}.${d2}${'0'.repeat(Math.abs(e))}`]);
   return o&&{q:to?`Write ${plain} in standard form.`:`Write ${ans} as an ordinary number.`,...o,chk:{k:'std',d1,d2,e,plain,ans:to?ans:plain},
     why:to?`Put the decimal point after the first digit: ${d1}.${d2}. Count how many places the point moved: ${Math.abs(e)}. ${e>0?'The number is big, so the power is positive':'The number is smaller than 1, so the power is negative'}: ${ans}. (${D} × 10${sup(e-1)} has the same value but is not standard form: the front number must be at least 1 and less than 10.)`
       :`The power is ${sgn(e)}, so move the decimal point ${Math.abs(e)} places ${e>0?'to the right (the number gets bigger)':'to the left (the number gets smaller)'}: ${plain}.`} }],
 ['num',()=>{ if(Math.random()<.4){ const x=pick([4,6,8,9,10,12]), y=pick([6,8,10,12,14,15,18].filter(v=>v!==x&&v%x&&x%v)), L=lcm(x,y), hi=Math.max(x,y), o=numQ(L,[x*y,gcd(x,y),L*2,x+y,hi]);
     return o&&{q:`What is the lowest common multiple (LCM) of ${x} and ${y}?`,...o,typed:tN(L),chk:{k:'lcm',x,y,ans:L},
       why:`List the multiples of the bigger number, ${hi}: ${[...Array(L/hi)].map((_,k)=>(k+1)*hi).join(', ')}. Stop at the first one ${Math.min(x,y)} also goes into: ${L}.${x*y!==L?` (${x} × ${y} = ${x*y} is a common multiple, but not the lowest.)`:''}`} }
   const g=pick([4,6,8,9,12,15]), [m,n]=pick([[2,3],[2,5],[3,4],[3,5],[2,7],[4,5],[3,7],[5,6]]), a=g*m, b=g*n, p=[2,3,5].find(k=>g%k===0);
   const o=numQ(g,[p,g/p,a,lcm(a,b),2*g,1]);
   return o&&{q:`What is the highest common factor (HCF) of ${a} and ${b}?`,...o,typed:tN(g),chk:{k:'hcf',x:a,y:b,ans:g},
     why:`The HCF is the biggest number that divides into both. ${a} = ${g} × ${m} and ${b} = ${g} × ${n}, and ${m} and ${n} share no factor, so it is ${g}. ${p} divides both too, but it is not the highest.`} }],
 ['num',()=>{ const f=rnd(0,3);
   if(f===0){ const a=rnd(2,9), b=rnd(2,9), c=rnd(2,9), ans=a+b*c, o=numQ(ans,[(a+b)*c,a*b+c,a+b+c,ans+1,ans-1]);
     return o&&{q:`Work out ${a} + ${b} × ${c}.`,...o,typed:tN(ans),chk:{k:'eval',e:`${a}+${b}*${c}`,ans},why:`Multiply before you add. ${b} × ${c} = ${b*c}, then ${a} + ${b*c} = ${ans}. Going left to right gives ${(a+b)*c}, which is wrong.`} }
   if(f===1){ const c=rnd(2,6), k=rnd(2,6), b=c*k, a=k+rnd(3,15), ans=a-k, o=numQ(ans,[int((a-b)/c),a-b-c,a-b+c,ans+1,ans-1,a+k]);
     return o&&{q:`Work out ${a} − ${b} ÷ ${c}.`,...o,typed:tN(ans),chk:{k:'eval',e:`${a}-${b}/${c}`,ans},why:`Divide before you subtract. ${b} ÷ ${c} = ${k}, then ${a} − ${k} = ${ans}.`} }
   if(f===2){ const a=rnd(2,9), b=rnd(2,6), ans=a+b*b, o=numQ(ans,[(a+b)**2,a+2*b,a*a+b*b,a*b*b,ans+1]);
     return o&&{q:`Work out ${a} + ${b}².`,...o,typed:tN(ans),chk:{k:'eval',e:`${a}+${b}**2`,ans},why:`Indices (powers) come before adding. ${b}² = ${b} × ${b} = ${b*b} (not ${b} × 2). Then ${a} + ${b*b} = ${ans}.`} }
   const a=rnd(2,6), b=rnd(1,5), c=rnd(2,5), d=rnd(1,9), ans=a*(b+c)-d, o=numQ(ans,[a*b+c-d,a*(b+c-d),a+b+c-d,ans+a,ans-a]);
   return o&&{q:`Work out ${a} × (${b} + ${c}) − ${d}.`,...o,typed:tN(ans),chk:{k:'eval',e:`${a}*(${b}+${c})-${d}`,ans},why:`Brackets first: ${b} + ${c} = ${b+c}. Then multiply: ${a} × ${b+c} = ${a*(b+c)}. Then subtract: ${a*(b+c)} − ${d} = ${ans}.`} }],
 ['num',()=>{ const [b,d]=shuf([2,3,4,5,6,8,10]).slice(0,2), a=rnd(1,b-1), c=rnd(1,d-1), sub=Math.random()<.35; if(sub&&a*d<=c*b) return null;
   const top=sub?a*d-c*b:a*d+c*b, ans=fr(top,b*d), L=lcm(b,d), A=a*L/b, C=c*L/d, T=sub?A-C:A+C;
   const o=strQ(ans,[sub?(a!==c&&b!==d?`${Math.abs(a-c)}/${Math.abs(b-d)}`:''):`${a+c}/${b+d}`,`${sub?Math.abs(a-c)||1:a+c}/${b*d}`,fr(a*c,b*d),fr(top+1,b*d),fr(top,b+d)]);
   return o&&{q:`Work out ${a}/${b} ${sub?'−':'+'} ${c}/${d}. Give your answer as a fraction in its simplest form.`,...o,typed:tS(ans),chk:{k:'fracAdd',a,b,c,d,sub,ans},
     why:`Make the bottoms the same. Both ${b} and ${d} go into ${L}. ${a}/${b} = ${A}/${L} and ${c}/${d} = ${C}/${L}. Now ${sub?'subtract':'add'} the tops only: ${A} ${sub?'−':'+'} ${C} = ${T}, giving ${T}/${L}${ans!==`${T}/${L}`?`, which simplifies to ${ans}`:''}. Never ${sub?'subtract':'add'} the bottoms.`} }],
 ['num',()=>{ if(Math.random()<.5){ const N=rnd(10000,99999), n=rnd(1,3), unit=10**(5-n), ans=Math.round(N/unit)*unit; if(String(ans).length!==5||N%unit===unit/2) return null;
     const o=numQ(ans,[Math.floor(N/unit),Math.floor(N/unit)*unit,Math.ceil(N/unit)*unit,Math.round(N/(unit/10))*(unit/10),Math.round(N/(unit*10))*unit*10].filter(v=>v>0),v=>v.toLocaleString('en-GB'));
     return o&&{q:`Round ${N.toLocaleString('en-GB')} to ${n} significant figure${n>1?'s':''}.`,...o,typed:[String(ans),ans.toLocaleString('en-GB')],chk:{k:'sfBig',N,n,ans},
       why:`Count ${n} digit${n>1?'s':''} from the first one: ${String(N).slice(0,n)}. The next digit is ${String(N)[n]}, which is ${+String(N)[n]>=5?'5 or more, so round up':'less than 5, so leave it'}. Then fill the rest with zeros so the number stays the same size: ${ans.toLocaleString('en-GB')}. Writing just ${Math.floor(N/unit)} changes the size of the number.`} }
   const D=rnd(1000,9999), n=rnd(1,2), cut=10**(4-n), r=Math.round(D/cut); if(r>=10**n||r%10===0||D%cut===cut/2) return null;
   const x='0.0'+D, ans='0.0'+r, fl=Math.floor(D/cut), o=strQ(ans,[(D/1e5).toFixed(n),'0.0'+(fl===r?fl+1:fl),'0.0'+Math.round(D/(cut/10)),'0.'+r,'0.00'+r]);
   return o&&{q:`Round ${x} to ${n} significant figure${n>1?'s':''}.`,...o,typed:[ans],chk:{k:'sfSmall',D,n,ans},
     why:`Zeros at the front do not count: the first significant figure is the ${String(D)[0]}. Keep ${n} digit${n>1?'s':''} from there (${String(D).slice(0,n)}); the next digit is ${String(D)[n]}, so ${+String(D)[n]>=5?'round up':'leave it'}: ${ans}. Rounding to ${n} decimal place${n>1?'s':''} would give ${(D/1e5).toFixed(n)}, which is a different question.`} }],
 ['num',()=>{ const b=pick([2,3,5,7,10]), m=rnd(2,9), n=rnd(2,6), f=rnd(0,2), big=m+n, show=k=>`${b}${sup(k)}`;
   const q=f===0?`${show(m)} × ${show(n)}`:f===1?`${show(big)} ÷ ${show(n)}`:`(${show(m)})${sup(n)}`, ans=f===0?m+n:f===1?m:m*n;
   const o=numQ(ans,[f===0?m*n:m+n,f===1?int(big/n):Math.abs(m-n),f===1?big+n:m**n,ans+1,ans-1,ans+2].filter(k=>k>0&&k<70),show);
   return o&&{q:`Write ${q} as a single power of ${b}.`,...o,chk:{k:'index',f,m:f===1?big:m,n,ans},
     why:f===0?`Multiplying powers of the same number: ADD the powers. ${m} + ${n} = ${ans}, so ${show(ans)}. (The ${b} does not change.)`:f===1?`Dividing powers of the same number: SUBTRACT the powers. ${big} − ${n} = ${ans}, so ${show(ans)}.`:`A power of a power: MULTIPLY the powers. ${m} × ${n} = ${ans}, so ${show(ans)}.`} }],
 ['num',()=>{ const a=rnd(2,12), b=rnd(2,12), f=rnd(0,3); if(a===b) return null;
   const [q,ans,why,e]=[
     [`${a} − (−${b})`,a+b,`Subtracting a negative is the same as adding: ${a} + ${b} = ${a+b}.`,`${a}-(-${b})`],
     [`−${a} − ${b}`,-a-b,`Start at −${a} and go ${b} further down the number line: −${a+b}. There is only one subtraction here, so nothing turns into a plus.`,`-${a}-${b}`],
     [`−${a} × −${b}`,a*b,`Negative × negative = positive: ${a*b}.`,`-${a}*-${b}`],
     [`−${a} + ${b}`,b-a,`Start at −${a} and go up ${b}: ${sgn(b-a)}.`,`-${a}+${b}`]][f];
   const o=numQ(ans,[-ans,a-b,b-a,a+b,-a-b,a*b,-a*b],sgn);
   return o&&{q:`Work out ${q}.`,...o,typed:tN(ans),chk:{k:'eval',e,ans},why} }],
 // ---- algebra ----
 ['alg',()=>{ const x=nz(-6,12), a=rnd(2,9), b=nz(-15,15), c=a*x+b, o=numQ(x,[int((c+b)/a),c-b,-x,x+1,x-1,x+2],sgn);
   return o&&{q:`Solve ${lin(a,b)} = ${sgn(c)}.`,...o,typed:tN(x),chk:{k:'solve',l:[a,b],r:[0,c],ans:x},
     why:`Undo the ${b<0?'− '+(-b):'+ '+b} first: ${b<0?'add':'subtract'} ${Math.abs(b)} ${b<0?'to':'from'} both sides. ${a}x = ${sgn(c)} ${b<0?'+':'−'} ${Math.abs(b)} = ${sgn(c-b)}. Then divide both sides by ${a}: x = ${sgn(c-b)} ÷ ${a} = ${sgn(x)}. Check: ${a} × ${par(x)} ${b<0?'−':'+'} ${Math.abs(b)} = ${sgn(c)}.`} }],
 ['alg',()=>{ const x=nz(-5,9), c=rnd(1,5), a=c+rnd(1,5), b=nz(-12,12), d=(a-c)*x+b; if(d===0) return null;
   const o=numQ(x,[int((d-b)/(a+c)),int((d+b)/(a-c)),-x,x+1,x-1,x+2],sgn);
   return o&&{q:`Solve ${lin(a,b)} = ${lin(c,d)}.`,...o,typed:tN(x),chk:{k:'solve',l:[a,b],r:[c,d],ans:x},
     why:`Get the x terms on one side: subtract ${c===1?'':c}x from both sides. ${lin(a-c,b)} = ${sgn(d)}. Now ${b<0?'add':'subtract'} ${Math.abs(b)} ${b<0?'to':'from'} both sides: ${a-c===1?'':a-c}x = ${sgn(d-b)}.${a-c===1?'':` Divide by ${a-c}: x = ${sgn(x)}.`} Check: put x = ${sgn(x)} into both sides and each gives ${sgn(a*x+b)}.`} }],
 ['alg',()=>{ const a=nz(-9,9), b=nz(-9,9), ans=quad(a+b,a*b);
   const o=strQ(ans,[quad(0,a*b),quad(a+b,a+b),quad(a*b,a+b),quad(-(a+b),a*b),quad(a+b,-a*b)]);
   return o&&{q:`Expand and simplify ${brk(a)}${brk(b)}.`,...o,chk:{k:'expand',a,b,ans},
     why:`Multiply every term in the first bracket by every term in the second. x × x = x². x × ${par(b)} = ${sgn(b)}x. ${sgn(a)} × x = ${sgn(a)}x. ${sgn(a)} × ${par(b)} = ${sgn(a*b)}. Collect the x terms: ${sgn(b)}x and ${sgn(a)}x make ${a+b===0?'0, so they cancel':sgn(a+b)+'x'}. Answer: ${ans}. The trap is forgetting the two middle terms.`} }],
 ['alg',()=>{ const a=nz(-9,9), b=nz(-9,9); if(a>=b||a+b===0) return null; const ans=brk(a)+brk(b);
   const o=strQ(ans,[brk(-a)+brk(-b),brk(-a)+brk(b),brk(a)+brk(-b),Math.abs(a)!==1&&Math.abs(b)!==1?brk(1)+brk(a*b):'',brk(a+b)+brk(a*b)]);
   return o&&{q:`Factorise ${quad(a+b,a*b)}.`,...o,chk:{k:'factor',a,b,ans},
     why:`You need two numbers that MULTIPLY to ${sgn(a*b)} and ADD to ${sgn(a+b)}. Those are ${sgn(a)} and ${sgn(b)}: ${sgn(a)} × ${par(b)} = ${sgn(a*b)} and ${sgn(a)} + ${par(b)} = ${sgn(a+b)}. So ${ans}. Check by expanding it.`} }],
 ['alg',()=>{ const a=nz(-5,6), b=nz(-5,6);
   if(Math.random()<.5){ const k=rnd(2,5), m=rnd(2,4), ans=k*a*a-m*b, o=numQ(ans,[(k*a)**2-m*b,k*2*a-m*b,k*a*a+m*b,-k*a*a-m*b,ans+1],sgn);
     return o&&{q:`Work out the value of ${k}a² − ${m}b when a = ${sgn(a)} and b = ${sgn(b)}.`,...o,typed:tN(ans),chk:{k:'eval',e:`${k}*(${a})**2-${m}*(${b})`,ans},
       why:`Square first: a² = ${par(a)} × ${par(a)} = ${a*a}${a<0?' (a negative squared is positive)':''}. Then ${k} × ${a*a} = ${k*a*a}. Next ${m}b = ${m} × ${par(b)} = ${sgn(m*b)}. So ${k*a*a} − ${par(m*b)} = ${sgn(ans)}. Only the a is squared, not the ${k}.`} }
   const ans=2*a-b*b, o=numQ(ans,[2*a+b*b,2*a-2*b,(2*a-b)**2,a*a-b*b,ans+1],sgn);
   return o&&{q:`Work out the value of 2a − b² when a = ${sgn(a)} and b = ${sgn(b)}.`,...o,typed:tN(ans),chk:{k:'eval',e:`2*(${a})-(${b})**2`,ans},
     why:`2a = 2 × ${par(a)} = ${sgn(2*a)}. b² = ${par(b)} × ${par(b)} = ${b*b}${b<0?' (positive: a negative times a negative)':''}. So ${sgn(2*a)} − ${b*b} = ${sgn(ans)}.`} }],
 ['alg',()=>{ const d=nz(-6,9), t1=rnd(-5,20), c=t1-d; if(c===0||Math.abs(d)===1||Math.abs(t1)<2) return null; const seq=[0,1,2,3].map(i=>sgn(t1+i*d)).join(', '), ans=lin(d,c,'n');
   const o=strQ(ans,[`n ${d<0?'−':'+'} ${Math.abs(d)}`,lin(d,t1,'n'),lin(t1,d,'n'),lin(d,-c,'n'),lin(-d,c,'n')]);
   return o&&{q:`Find the nth term of the sequence ${seq}, …`,...o,chk:{k:'nth',d,t1,ans},
     why:`The terms go ${d>0?'up':'down'} by ${Math.abs(d)} each time, so the rule starts ${sgn(d)}n. When n = 1, ${sgn(d)}n = ${sgn(d)}, but the first term is ${sgn(t1)}. ${sgn(t1)} − ${par(d)} = ${sgn(c)}, so ${c>0?'add':'subtract'} ${Math.abs(c)}: ${ans}. Check with n = 2: ${sgn(d*2+c)}. "n ${d<0?'−':'+'} ${Math.abs(d)}" is the common wrong answer: that says how to get the NEXT term, not the nth.`} }],
 ['alg',()=>{ const x1=rnd(-4,4), y1=rnd(-6,6), dx=rnd(1,4), m=nz(-4,4), x2=x1+dx, y2=y1+m*dx;
   const o=numQ(m,[-m,m*dx,dx,m+1,m-1,int(dx/m)],sgn);
   return o&&{q:`What is the gradient of the straight line through (${sgn(x1)}, ${sgn(y1)}) and (${sgn(x2)}, ${sgn(y2)})?`,...o,typed:tN(m),chk:{k:'grad',x1,y1,x2,y2,ans:m},
     why:`Gradient = change in y ÷ change in x. Change in y: ${sgn(y2)} − ${par(y1)} = ${sgn(y2-y1)}. Change in x: ${sgn(x2)} − ${par(x1)} = ${dx}. ${sgn(y2-y1)} ÷ ${dx} = ${sgn(m)}.${m<0?' Negative, because the line goes downhill from left to right.':''}`} }],
 ['alg',()=>{ const x=nz(-4,8), y=nz(-4,8), a1=rnd(1,5), b1=rnd(1,5), a2=rnd(1,5), b2=nz(-5,5); if(a1*b2-a2*b1===0||x===y) return null;
   const yT=b=>`${b<0?'−':'+'} ${Math.abs(b)===1?'':Math.abs(b)}y`, c1=a1*x+b1*y, c2=a2*x+b2*y, s=b2<0?1:-1, o=numQ(x,[y,-x,x+1,x-1,x+y],sgn);
   return o&&{q:'Solve the simultaneous equations. What is the value of x?',sql:`${lin(a1,0)} ${yT(b1)} = ${sgn(c1)}\n${lin(a2,0)} ${yT(b2)} = ${sgn(c2)}`,...o,hard:true,pickOnly:true,typed:tN(x),chk:{k:'simul',a1,b1,c1,a2,b2,c2,ans:x},
     why:`Make the y terms match: multiply the first equation by ${Math.abs(b2)} and the second by ${b1}, so both have ${b1*Math.abs(b2)}y. ${b2<0?'The signs are different, so ADD the equations':'The signs are the same, so SUBTRACT the second from the first'} and the y terms disappear, leaving ${sgn(a1*Math.abs(b2)+s*a2*b1)}x = ${sgn(c1*Math.abs(b2)+s*c2*b1)}, so x = ${sgn(x)}. Put x back into either equation to get y = ${sgn(y)}, then check both in the other equation.`} }],
 ['alg',()=>{ const neg=Math.random()<.35, a=(neg?-1:1)*rnd(2,6), k=nz(-6,8), b=nz(-9,9), c=a*k+b, lt=Math.random()<.5, s=lt?'<':'>', f=neg?(lt?'>':'<'):s, ans=`x ${f} ${sgn(k)}`;
   const o=strQ(ans,[`x ${f==='<'?'>':'<'} ${sgn(k)}`,`x ${f} ${sgn(-k)}`,`x = ${sgn(k)}`,c-b!==k?`x ${f} ${sgn(c-b)}`:'',`x ${f} ${sgn(k+1)}`]);
   return o&&{q:`Solve ${lin(a,b)} ${s} ${sgn(c)}.`,...o,...(neg?{hard:true}:{}),chk:{k:'ineq',a,b,c,lt,ans},
     why:`Treat it like an equation. ${b<0?'Add':'Subtract'} ${Math.abs(b)} ${b<0?'to':'from'} both sides: ${sgn(a)}x ${s} ${sgn(c-b)}. Divide both sides by ${sgn(a)}${neg?`. You are dividing by a NEGATIVE number, so the sign flips: ${ans}`:`: ${ans}`}. Keep the inequality sign in your answer: "x = ${sgn(k)}" loses the mark.`} }],
 ['alg',()=>{ const a=rnd(2,6), b=nz(-6,6), c=rnd(2,5), d=nz(-6,6), p=a+c, q=a*b+c*d, ans=lin(p,q);
   const o=strQ(ans,[lin(p,b+d),lin(p,a*b+d),lin(a*c,q),lin(p,a*b-c*d),lin(p,q+1)]);
   return o&&{q:`Expand and simplify ${a}${brk(b)} + ${c}${brk(d)}.`,...o,chk:{k:'expand2',a,b,c,d,ans},
     why:`Multiply everything inside each bracket by the number outside. ${a} × x = ${a}x and ${a} × ${par(b)} = ${sgn(a*b)}. ${c} × x = ${c}x and ${c} × ${par(d)} = ${sgn(c*d)}. Collect: ${a}x + ${c}x = ${p}x, and ${sgn(a*b)} ${c*d<0?'−':'+'} ${Math.abs(c*d)} = ${sgn(q)}. Answer: ${ans}. The trap is multiplying only the first term in a bracket.`} }],
 // ---- ratio, proportion and rates of change ----
 ['ratio',()=>{ const [a,b]=pick([[1,2],[1,3],[2,3],[1,4],[3,4],[2,5],[3,5],[4,5],[1,5],[2,7],[3,7],[5,7]]), unit=rnd(3,25), total=(a+b)*unit, [n1,n2]=two(), first=Math.random()<.5, mine=first?a:b, ans=mine*unit;
   const o=numQ(ans,[unit,(first?b:a)*unit,total/2,int(total/mine),ans+unit,total-unit].filter(v=>v>0),pounds);
   return o&&{q:`${n1} and ${n2} share £${total} in the ratio ${a} : ${b}. How much does ${first?n1:n2} get?`,...o,typed:tN(ans,'£'),chk:{k:'share',a,b,total,first,ans},
     why:`Add the parts: ${a} + ${b} = ${a+b} parts. One part: £${total} ÷ ${a+b} = £${unit}. ${first?n1:n2} has ${mine} part${mine>1?'s':''}: ${mine} × £${unit} = £${ans}. Check: the two shares, £${a*unit} and £${b*unit}, add up to £${total}.`} }],
 ['ratio',()=>{ const [a,b]=pick([[2,3],[3,4],[2,5],[3,5],[4,5],[2,7],[3,7],[5,7],[3,8],[5,8]]), unit=rnd(3,20), [n1,n2]=two(), tot=Math.random()<.4, ans=tot?(a+b)*unit:b*unit;
   const o=numQ(ans,[a*unit+(b-a),a*unit*b,unit,tot?b*unit:(a+b)*unit,a*unit*(a+b),ans+unit].filter(v=>v>0),pounds);
   return o&&{q:`${n1} and ${n2} share some money in the ratio ${a} : ${b}. ${n1} gets £${a*unit}. ${tot?'How much money was shared in total?':`How much does ${n2} get?`}`,...o,typed:tN(ans,'£'),chk:{k:'ratioPart',a,b,unit,tot,ans},
     why:`This time you are given one SHARE, not the total. ${n1}'s ${a} parts are £${a*unit}, so one part is £${a*unit} ÷ ${a} = £${unit}. ${tot?`There are ${a} + ${b} = ${a+b} parts altogether: ${a+b} × £${unit} = £${ans}.`:`${n2} has ${b} parts: ${b} × £${unit} = £${ans}.`} Do not divide £${a*unit} by ${a+b}: £${a*unit} is not the total.`} }],
 ['ratio',()=>{ const speed=20*rnd(2,6), h=rnd(1,3), min=pick([15,30,45]), t=h+min/60, ans=speed*t, f=v=>`${dp(v)} km`;
   const o=numQ(ans,[speed*(h+min/100),speed*h,speed/t,ans+speed,speed*(h+1)],f);
   return o&&{q:`A car travels at a steady ${speed} km/h for ${h} hour${h>1?'s':''} ${min} minutes. How far does it go?`,...o,typed:tN(ans,'',' km'),chk:{k:'dist',speed,h,min,ans},
     why:`Distance = speed × time, but the time must be in hours. ${min} minutes = ${min} ÷ 60 = ${min/60} hours, so the time is ${t} hours (not ${h}.${min}: an hour has 60 minutes). ${speed} × ${t} = ${dp(ans)} km.`} }],
 ['ratio',()=>{ const n=pick([4,6,8]), per=5*rnd(3,30), m=pick([3,5,9,10,12,14,18].filter(v=>v!==n)), q=n*per, ans=m*per, item=pick(['flour','sugar','rice','butter','pasta']), f=v=>`${dp(v)} g`;
   const o=numQ(ans,[q+(m-n),q+m,per,q*m,ans+per,q*n/m],f);
   return o&&{q:`A recipe for ${n} people uses ${q} g of ${item}. How much ${item} is needed for ${m} people?`,...o,typed:tN(ans,'',' g'),chk:{k:'recipe',n,q,m,ans},
     why:`Find the amount for ONE person first: ${q} ÷ ${n} = ${per} g. Then multiply by ${m}: ${per} × ${m} = ${ans} g. ${m>n?`Just adding ${m-n} because there are ${m-n} more people`:`Just taking off ${n-m} because there are ${n-m} fewer people`} is the usual mistake: proportion is multiplying, not adding.`} }],
 ['ratio',()=>{ const P=500*rnd(1,10), r=pick([2,3,4,5]), n=pick([2,3]), ans=+(P*(1+r/100)**n).toFixed(2), f=v=>'£'+v.toFixed(2);
   const o=numQ(ans,[P*(1+r*n/100),+(P*(1+r/100)**n-P).toFixed(2),P*(1+r/100),+(P*(1+r/100)**(n+1)).toFixed(2),P+r*n],f);
   return o&&{q:`(Calculator) £${P.toLocaleString('en-GB')} is invested at ${r}% compound interest per year. How much is it worth after ${n} years?`,...o,hard:true,typed:tN(ans,'£'),chk:{k:'compound',P,r,n,ans},
     why:`Each year the money is multiplied by 1.0${r} (100% + ${r}%). Over ${n} years: ${P} × 1.0${r}${sup(n)} = £${ans.toFixed(2)}. Simple interest (${r}% of the ORIGINAL each year) would give £${(P*(1+r*n/100)).toFixed(2)}: compound interest earns interest on the interest too.`} }],
 ['ratio',()=>{ const p=pick([5,10,20,25,40,60]), old=20*rnd(2,20), up=Math.random()<.6, now=old*(100+(up?p:-p))/100, diff=Math.abs(now-old), f=v=>`${dp(v)}%`;
   const o=numQ(p,[diff,diff/now*100,now/old*100,old/now*100,p+5],f);
   return o&&{q:`The price of a ticket ${up?'rises':'falls'} from £${old} to £${now}. What is the percentage ${up?'increase':'decrease'}?`,...o,typed:tN(p,'','%'),chk:{k:'pctOfChange',old,now,ans:p},
     why:`Percentage change = change ÷ ORIGINAL × 100. Change: £${diff}. Original: £${old}. ${diff} ÷ ${old} = ${dp(diff/old,4)}, × 100 = ${p}%. Dividing by the new price (£${now}) is the usual mistake.`} }],
 ['ratio',()=>{ const d=pick([2,2.5,4,5,8]), v=10*rnd(2,12), m=d*v;
   if(Math.random()<.5){ const o=numQ(m,[v/d,v+d,m*10,m/2,m+v],x=>`${dp(x)} g`);
     return o&&{q:`A metal has a density of ${d} g/cm³. What is the mass of ${v} cm³ of it?`,...o,typed:tN(m,'',' g'),chk:{k:'mass',d,v,ans:m},why:`Mass = density × volume = ${d} × ${v} = ${m} g. The units help: g/cm³ × cm³ leaves g.`} }
   const o=numQ(d,[v/m,m*v,m-v,d*10,d+1],x=>`${dp(x,3)} g/cm³`);
   return o&&{q:`A block has a mass of ${m} g and a volume of ${v} cm³. What is its density?`,...o,typed:tN(d,'',' g/cm³'),chk:{k:'density',m,v,ans:d},why:`Density = mass ÷ volume = ${m} ÷ ${v} = ${d} g/cm³. The units tell you which way round: grams PER cm³ means grams ÷ cm³.`} }],
 // ---- geometry and measures ----
 ['geo',()=>{ if(Math.random()<.5){ const b=2*rnd(2,10), h=rnd(3,15), s=h+rnd(1,4), ans=b*h/2, f=v=>`${dp(v)} cm²`, o=numQ(ans,[b*h,b+h+s,b*s/2,b*s,ans+b],f);
     return o&&{q:`A triangle has base ${b} cm and perpendicular height ${h} cm. One of its sloping sides is ${s} cm. What is its area?`,...o,typed:tN(ans,'',' cm²'),chk:{k:'tri',b,h,ans},
       why:`Area of a triangle = ½ × base × perpendicular height = ½ × ${b} × ${h} = ${ans} cm². The sloping side (${s} cm) is not needed: it is there to tempt you. Forgetting the ½ gives ${b*h}.`} }
   const a=rnd(3,12), b=a+2*rnd(1,5), h=rnd(2,10), ans=(a+b)/2*h, f=v=>`${dp(v)} cm²`, o=numQ(ans,[(a+b)*h,a*b*h/2,a+b+h,a*h+b,ans+h],f);
   return o&&{q:`A trapezium has parallel sides of ${a} cm and ${b} cm. The distance between them is ${h} cm. What is its area?`,...o,typed:tN(ans,'',' cm²'),chk:{k:'trap',a,b,h,ans},
     why:`Area = ½(a + b) × h. Add the parallel sides: ${a} + ${b} = ${a+b}. Halve: ${(a+b)/2}. Multiply by the height: ${(a+b)/2} × ${h} = ${ans} cm².`} }],
 ['geo',()=>{ const r=rnd(3,12), useD=Math.random()<.5, area=Math.random()<.5, u=area?' cm²':' cm', ans=`${area?r*r:2*r}π${u}`;
   const o=strQ(ans,[`${area?2*r:r*r}π${u}`,`${area?4*r*r:4*r}π${u}`,`${r}π${u}`,`${area?r*r*2:r*r*r}π${u}`]);
   return o&&{q:`A circle has ${useD?`diameter ${2*r}`:`radius ${r}`} cm. What is its ${area?'area':'circumference'}? Give your answer in terms of π.`,...o,chk:{k:'circle',r,area,ans},
     why:`${useD?`The radius is half the diameter: ${2*r} ÷ 2 = ${r} cm. `:''}${area?`Area = πr² = π × ${r} × ${r} = ${r*r}π cm². Square the RADIUS${useD?', not the diameter':''}, and r² means ${r} × ${r}, not ${r} × 2.`:`Circumference = πd = π × ${2*r} = ${2*r}π cm.`} "In terms of π" means leave π in the answer.`} }],
 ['geo',()=>{ const [a,b,c]=pick(TRIPLES), f=v=>`${dp(v)} cm`;
   if(Math.random()<.5){ const o=numQ(c,[a+b,a*a+b*b,Math.sqrt(b*b-a*a),c+1,(a+b)/2],f);
     return o&&{q:`A right-angled triangle has shorter sides of ${a} cm and ${b} cm. How long is the hypotenuse?`,...o,typed:tN(c,'',' cm'),chk:{k:'pyth',a,b,ans:c},
       why:`a² + b² = c². ${a}² = ${a*a} and ${b}² = ${b*b}. Add: ${a*a+b*b}. Square root: √${a*a+b*b} = ${c} cm. Do not stop at ${a*a+b*b} (that is c²), and do not just add ${a} + ${b}.`} }
   const o=numQ(a,[Math.sqrt(c*c+b*b),c-b,c*c-b*b,a+1,(c+b)/2],f);
   return o&&{q:`A right-angled triangle has a hypotenuse of ${c} cm. One of the shorter sides is ${b} cm. How long is the other shorter side?`,...o,typed:tN(a,'',' cm'),chk:{k:'pythShort',b,c,ans:a},
     why:`You are finding a SHORTER side, so subtract. ${c}² = ${c*c} and ${b}² = ${b*b}. ${c*c} − ${b*b} = ${c*c-b*b}. Square root: √${c*c-b*b} = ${a} cm. Adding the squares gives ${dp(Math.sqrt(c*c+b*b))}, which is longer than the hypotenuse: impossible.`} }],
 ['geo',()=>{ const f=rnd(0,4), deg=v=>`${dp(v)}°`;
   if(f===0){ const a=rnd(25,95), b=rnd(20,150-a), ans=180-a-b, o=numQ(ans,[360-a-b,a+b,180-a,Math.abs(90-b),ans+10].filter(v=>v>0),deg);
     return o&&{q:`Two angles of a triangle are ${a}° and ${b}°. What is the third angle?`,...o,typed:tN(ans,'','°'),chk:{k:'tri3',a,b,ans},why:`Angles in a triangle add up to 180°. ${a} + ${b} = ${a+b}. 180 − ${a+b} = ${ans}°.`} }
   if(f===1){ const base=rnd(25,80), apex=180-2*base, give=Math.random()<.5, ans=give?base:apex; if(apex===base) return null;
     const o=numQ(ans,(give?[180-apex,apex,(360-apex)/2,base+5,base-5]:[180-base,base,360-2*base,Math.abs(90-base),apex+10]).filter(v=>v>0),deg);
     return o&&{q:give?`An isosceles triangle has an angle of ${apex}° between its two equal sides. How big is each of the other two angles?`:`The two equal angles of an isosceles triangle are ${base}° each. What is the third angle?`,...o,typed:tN(ans,'','°'),chk:{k:'isos',base,apex,give,ans},
       why:give?`The other two angles are equal. 180 − ${apex} = ${180-apex}, shared equally: ${180-apex} ÷ 2 = ${base}°.`:`${base} + ${base} = ${2*base}. 180 − ${2*base} = ${apex}°.`} }
   const n=pick([5,6,8,9,10,12,15,18,20]), name={5:'pentagon',6:'hexagon',8:'octagon',9:'nonagon',10:'decagon'}[n]||`${n}-sided polygon`;
   if(f===2){ const ans=(n-2)*180, o=numQ(ans,[n*180,360,(n-1)*180,(n-3)*180,n*90],deg);
     return o&&{q:`What do the interior angles of a ${name} add up to?`,...o,typed:tN(ans,'','°'),chk:{k:'intSum',n,ans},why:`Sum of interior angles = (n − 2) × 180°. A ${name} has ${n} sides: (${n} − 2) × 180 = ${n-2} × 180 = ${ans}°. (It splits into ${n-2} triangles.)`} }
   if(f===3){ const ans=360/n, o=numQ(ans,[180-360/n,180/n,360/(n-2),ans+5,ans*2],deg);
     return o&&{q:`What is the size of each exterior angle of a regular ${name}?`,...o,typed:tN(ans,'','°'),chk:{k:'ext',n,ans},why:`Exterior angles of any polygon add up to 360°. A regular ${name} has ${n} equal ones: 360 ÷ ${n} = ${ans}°.`} }
   const ans=180-360/n, o=numQ(ans,[360/n,(n-2)*180,180/n,180-180/n,ans-10],deg);
   return o&&{q:`What is the size of each interior angle of a regular ${name}?`,...o,typed:tN(ans,'','°'),chk:{k:'int',n,ans},why:`Quickest way: find the exterior angle first. 360 ÷ ${n} = ${360/n}°. Interior and exterior angles sit on a straight line, so interior = 180 − ${360/n} = ${ans}°.`} }],
 ['geo',()=>{ const f=rnd(0,2);
   if(f===0){ const l=rnd(3,12), w=rnd(2,9), h=rnd(2,8), ans=l*w*h, u=v=>`${dp(v)} cm³`, o=numQ(ans,[l+w+h,2*(l*w+l*h+w*h),l*w,ans/2,l*w+h],u);
     return o&&{q:`A cuboid measures ${l} cm by ${w} cm by ${h} cm. What is its volume?`,...o,typed:tN(ans,'',' cm³'),chk:{k:'cuboid',l,w,h,ans},why:`Volume = length × width × height = ${l} × ${w} × ${h} = ${ans} cm³. (${2*(l*w+l*h+w*h)} is the surface area: a different question.)`} }
   if(f===1){ const r=rnd(2,7), h=rnd(3,12), ans=`${r*r*h}π cm³`, o=strQ(ans,[`${2*r*h}π cm³`,`${r*h}π cm³`,`${4*r*r*h}π cm³`,`${r*r}π cm³`,`${r*r+h}π cm³`]);
     return o&&{q:`A cylinder has radius ${r} cm and height ${h} cm. What is its volume? Give your answer in terms of π.`,...o,chk:{k:'cyl',r,h,ans},why:`A cylinder is a prism with a circle on the end. Area of the circle: πr² = π × ${r}² = ${r*r}π. Multiply by the height: ${r*r}π × ${h} = ${r*r*h}π cm³.`} }
   const b=2*rnd(2,6), h=rnd(3,9), L=rnd(5,15), ans=b*h/2*L, u=v=>`${dp(v)} cm³`, o=numQ(ans,[b*h*L,b*h/2,b+h+L,ans+L,b*h/2+L],u);
   return o&&{q:`A triangular prism is ${L} cm long. Its triangular end has base ${b} cm and height ${h} cm. What is its volume?`,...o,typed:tN(ans,'',' cm³'),chk:{k:'prism',b,h,L,ans},why:`Volume of a prism = area of the end × length. End: ½ × ${b} × ${h} = ${b*h/2} cm². Times the length: ${b*h/2} × ${L} = ${ans} cm³.`} }],
 ['geo',()=>{ const th=pick([25,32,38,41,47,53,58,64]), s=rnd(5,20), f=rnd(0,2), u=v=>`${v.toFixed(1)} cm`, S=Math.sin(rad(th)), C=Math.cos(rad(th)), T=Math.tan(rad(th));
   const [given,want,ans,ratio]=[['hypotenuse','opposite',s*S,'sin'],['hypotenuse','adjacent',s*C,'cos'],['adjacent','opposite',s*T,'tan']][f];
   const o=numQ(ans,[s*S,s*C,s*T,s/S,s/C,s/T],u);
   return o&&{q:`(Calculator) In a right-angled triangle, one angle is ${th}° and the ${given} is ${s} cm. How long is the side ${want==='opposite'?'opposite':'adjacent to'} the ${th}° angle? Give your answer to 1 decimal place.`,...o,hard:true,typed:[ans.toFixed(1),ans.toFixed(1)+' cm',ans.toFixed(1)+'cm'],chk:{k:'trig',th,s,f,ans:+ans.toFixed(1)},
     why:`Label the sides from the ${th}° angle: you HAVE the ${given} and WANT the ${want}. That pair is ${ratio} (${ratio==='sin'?'SOH':ratio==='cos'?'CAH':'TOA'}). ${ratio} ${th}° = ${want} ÷ ${given}, so ${want} = ${s} × ${ratio} ${th}° = ${ans.toFixed(1)} cm. Check your calculator is in degrees (D or DEG on the screen).`} }],
 // ---- probability ----
 ['prob',()=>{ const a=rnd(2,9)*5, b=rnd(2,9)*5; if(a+b>=95) return null; const c=100-a-b, f=v=>(v/100).toFixed(2), cols=shuf(['red','blue','green','yellow']).slice(0,3);
   const o=numQ(c,[a+b,100-a,100-b,50,c+10,Math.abs(c-10)||5],f);
   return o&&{q:`A spinner can land on ${cols[0]}, ${cols[1]} or ${cols[2]}. What is the probability that it lands on ${cols[2]}?`,sql:`Colour        ${cols.map(x=>x.padEnd(8)).join('')}\nProbability   ${[f(a),f(b),'?'].map(x=>x.padEnd(8)).join('')}`,...o,pickOnly:true,typed:[f(c),String(c/100),c+'%'],chk:{k:'notP',a,b,ans:c},
     why:`All the probabilities add up to 1. ${f(a)} + ${f(b)} = ${f(a+b)}. 1 − ${f(a+b)} = ${f(c)}.`} }],
 ['prob',()=>{ const p=pick([5,15,20,35,40,60]), N=20*rnd(2,15), ans=p*N/100, o=numQ(ans,[N-ans,p,ans*10,N/2,ans+N/20].filter(v=>v>0));
   return o&&{q:`The probability that a biased coin lands heads is ${(p/100).toFixed(2)}. It is thrown ${N} times. How many heads would you expect?`,...o,typed:tN(ans),chk:{k:'expect',p,N,ans},
     why:`Expected number = probability × number of trials = ${(p/100).toFixed(2)} × ${N} = ${ans}. It is an estimate: the real number will probably be close to ${ans}, not exactly it.`} }],
 ['prob',()=>{ const r=rnd(2,6), b=rnd(2,6), t=r+b, both=Math.random()<.5, top=both?r*r:r*b, ans=fr(top,t*t);
   const o=strQ(ans,[fr(2*r,t),fr(r,t),fr(r*(r-1),t*(t-1)),fr(top,t),fr(r+b,t*t),fr(top+1,t*t)]);
   return o&&{q:`A bag has ${r} red and ${b} blue counters. One is taken at random, its colour noted, and it is PUT BACK. Then another is taken. What is the probability of ${both?'two reds':'a red, then a blue'}?`,...o,typed:tS(ans),chk:{k:'withRep',r,b,both,ans},
     why:`The counter goes back, so the second pick has the same bag: the events are independent. P(red) = ${r}/${t}. P(${both?'red':'blue'}) = ${both?r:b}/${t}. AND means multiply: ${r}/${t} × ${both?r:b}/${t} = ${top}/${t*t}${ans!==`${top}/${t*t}`?` = ${ans}`:''}. Multiply tops and multiply bottoms: do not add.`} }],
 ['prob',()=>{ const r=rnd(3,6), b=rnd(2,6), t=r+b, ans=fr(r*(r-1),t*(t-1));
   const o=strQ(ans,[fr(r*r,t*t),fr(r-1,t-1),fr(2*r-1,2*t-1),fr(r*(r-1),t*t),fr(r,t)]);
   return o&&{q:`A bag has ${r} red and ${b} blue counters. Two are taken at random WITHOUT replacement. What is the probability that both are red?`,...o,hard:true,typed:tS(ans),chk:{k:'noRep',r,b,ans},
     why:`First red: ${r}/${t}. One red has gone, so there are ${r-1} reds left out of ${t-1}: second red is ${r-1}/${t-1}. Multiply: ${r}/${t} × ${r-1}/${t-1} = ${r*(r-1)}/${t*(t-1)}${ans!==`${r*(r-1)}/${t*(t-1)}`?` = ${ans}`:''}. Using ${r}/${t} twice is the "with replacement" answer.`} }],
 // ---- statistics ----
 ['stat',()=>{ const n=pick([5,6,7]), xs=[...Array(n)].map(()=>rnd(1,15)), s=[...xs].sort((a,b)=>a-b), sum=xs.reduce((a,b)=>a+b,0); if((sum*10)%n) return null;
   const mean=sum/n, median=n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2, range=s[n-1]-s[0], f=rnd(0,2), [name,ans]=[['mean',mean],['median',median],['range',range]][f];
   const o=numQ(ans,[mean,median,range,xs[Math.floor((n-1)/2)],s[n-1],sum,ans+1],v=>dp(v));
   return o&&{q:`Find the ${name} of these numbers.`,sql:xs.join(', '),...o,pickOnly:true,typed:tN(ans),chk:{k:'avg',xs,f,ans},
     why:f===0?`Add them all: ${xs.join(' + ')} = ${sum}. Divide by how many there are (${n}): ${sum} ÷ ${n} = ${dp(mean)}.`:f===1?`Put them in order first: ${s.join(', ')}. ${n%2?`The middle one (number ${(n+1)/2} of ${n}) is ${median}.`:`There are ${n} values, so the median is halfway between the two middle ones, ${s[n/2-1]} and ${s[n/2]}: ${dp(median)}.`} Taking the middle of the list as it was written is the usual mistake.`:`Range = biggest − smallest = ${s[n-1]} − ${s[0]} = ${range}. It measures spread; it is not an average.`} }],
 ['stat',()=>{ const start=rnd(0,2), fs=[...Array(5)].map(()=>rnd(1,9)), vs=fs.map((_,i)=>start+i), tf=fs.reduce((a,b)=>a+b,0), tfx=fs.reduce((a,f,i)=>a+f*vs[i],0), sv=vs.reduce((a,b)=>a+b,0); if((tfx*10)%tf) return null;
   const ans=tfx/tf, o=numQ(ans,[tfx/5,tf/5,sv/5,tfx/sv,ans+.5],v=>dp(v,2));
   return o&&{q:'The table shows the number of goals scored in some football matches. What is the mean number of goals per match?',sql:`Goals       ${vs.map(v=>String(v).padEnd(5)).join('')}\nFrequency   ${fs.map(v=>String(v).padEnd(5)).join('')}`,...o,pickOnly:true,typed:tN(ans),chk:{k:'freqMean',vs,fs,ans},
     why:`Multiply each number of goals by its frequency: ${vs.map((v,i)=>`${v} × ${fs[i]} = ${v*fs[i]}`).join(', ')}. Add those: ${tfx} goals in total. Add the frequencies: ${tf} matches. Mean = ${tfx} ÷ ${tf} = ${dp(ans,2)}. Divide by the total frequency (${tf}), not by the number of rows (5).`} }],
 ['stat',()=>{ const n=pick([4,5,6]), mean=rnd(4,15), known=[...Array(n-1)].map(()=>rnd(Math.max(1,mean-5),mean+5)), sum=known.reduce((a,b)=>a+b,0), ans=n*mean-sum; if(ans<1||ans>30) return null;
   const o=numQ(ans,[mean,n*mean,Math.round(sum/(n-1)),ans+n,Math.abs(ans-n)||1,ans+mean]);
   return o&&{q:`The mean of ${n} numbers is ${mean}. ${n-1} of the numbers are shown. What is the missing number?`,sql:known.join(', '),...o,pickOnly:true,typed:tN(ans),chk:{k:'missing',n,mean,known,ans},
     why:`Work backwards from the mean. Total of all ${n} numbers = mean × how many = ${mean} × ${n} = ${n*mean}. The ${n-1} you can see add up to ${sum}. Missing number = ${n*mean} − ${sum} = ${ans}.`} }],
];
const genFrom=g=>{ for(;;){const q=g[1](); if(q&&q.opts.length===4&&new Set(q.opts).size===4) return {t:'mc',topic:g[0],fixed:true,...q}} };
function gen(topic){ const pool=GENS.filter(g=>!topic||g[0]===topic); return genFrom(pick(pool.length?pool:GENS)) }
// n different questions on a topic for one paper: a different kind of calculation each time
function genSet(topic,n){
  const pool=shuf(GENS.filter(g=>g[0]===topic)), out=[], seen=new Set();
  for(let i=0;out.length<n;i++){ const q=genFrom(pool[i%pool.length]), key=q.q+'|'+(q.sql||''); if(!seen.has(key)){seen.add(key); out.push(q)} }
  return out;
}
