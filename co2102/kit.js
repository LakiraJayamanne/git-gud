// CO2102 Databases: everything specific to this kit. ../engine.js supplies the tabs and the machinery.
const KIT={id:'co2102',title:'CO2102 Databases',drillName:'Query drill',
  // which topics belong to which week, for the mastery chart after a mock
  weeks:[['Week 1: relational model',['model']],['Week 2: ER modelling',['er']],['Week 3: normalisation',['norm']],['Weeks 3 to 5: SQL querying',['sql']],
    ['Week 4: subqueries, joins, keys',['sub','join','keys']],['Week 6: ALTER, GRANT, roles',['alter','grant']],['Week 7: triggers',['trig']],['Week 8: security',['sec']]],
  drillIntro:'Every question here is freshly generated: the tables change each time, so you have to read them. Work the query out clause by clause before you pick.',
  mockNote:'The four formats of the real paper: multiple choice, multiple answer, fill in the blank and matching. The full-length one follows what classmates report for the real test: 50 questions in an hour, over half on queries, with many "complete the query" fill-ins.',
  // the real paper as classmates describe it: 50 questions, over half on queries, many "complete the query" fill-ins
  mock:(full,{take,gens})=>full
    ?[...gens(14),...shuf(FILLGENS).slice(0,14).map(genFill),...take('fill',2),...take('multi',12),...take('match',4),...take('mc',4)]
    :[...gens(8),...take('fill',3),...take('match',2),...take('multi',4),...take('mc',3)]};
const TOPICS={model:'Relational model',er:'ER modelling',norm:'Normalisation',sql:'SQL querying',sub:'Subqueries',join:'Joins',keys:'Keys in SQL',alter:'ALTER TABLE',grant:'GRANT and roles',trig:'Triggers',sec:'Security'};
const SECTION_TOPIC={1:'model',2:'er',3:'norm',4:'sql',5:'sql',6:'sub',7:'join',8:'keys',9:'alter',10:'grant',11:'trig',12:'sec'};

/* ---------- the practice test's tables ---------- */
const FEE={Premium:60,Standard:35,Student:20}, PRICE={Yoga:8,Spin:12,Boxing:15};
const NAMES=['Grace Owusu','Liam Walsh','Aisha Noor','Tom Baker','Fatima Said','Noah Clarke','Ravi Kumar'];
const BASE={m:[[1,'Premium',2021,'Leicester'],[2,'Standard',2023,'Derby'],[3,'Premium',2020,'Leicester'],[4,'Student',2024,'Nottingham'],[5,'Standard',2022,'Derby'],[6,'Premium',2021,'Leicester'],[7,'Student',2024,'Nottingham']]
  .map(([id,tier,year,city])=>({id,name:NAMES[id-1],tier,fee:FEE[tier],year,city})),
 b:[[1,1,'Yoga',2,'2024-01-10'],[2,1,'Spin',1,'2024-01-15'],[3,2,'Yoga',3,'2024-02-02'],[4,3,'Spin',2,'2024-02-20'],[5,3,'Boxing',1,'2024-03-05'],[6,4,'Yoga',1,'2024-03-11'],[7,6,'Boxing',4,'2024-04-01'],[8,6,'Spin',2,'2024-04-09']]
  .map(([id,mid,cls,spaces,date])=>({id,mid,cls,spaces,price:PRICE[cls],date}))};

function tablesNode(d){
  const w=el('div','tbls');
  w.innerHTML='<b>Member</b><table><tr><th>MemberID</th><th>Name</th><th>Tier</th><th>MonthlyFee</th><th>JoinYear</th><th>City</th></tr>'+
    d.m.map(r=>`<tr><td>${r.id}</td><td>${r.name}</td><td>${r.tier}</td><td>${r.fee}</td><td>${r.year}</td><td>${r.city}</td></tr>`).join('')+
    '</table><b>Booking</b><table><tr><th>BookingID</th><th>MemberID</th><th>ClassName</th><th>Spaces</th><th>PricePer</th><th>BookDate</th></tr>'+
    d.b.map(r=>`<tr><td>${r.id}</td><td>${r.mid}</td><td>${r.cls}</td><td>${r.spaces}</td><td>${r.price}</td><td>${r.date}</td></tr>`).join('')+'</table>';
  return w;
}

/* ---------- question bank ---------- */
const BANK=[];
const M=(topic,q,opts,a,why,x)=>BANK.push({t:'mc',topic,q,opts,a,why,...x});
const X=(topic,q,opts,a,why,x)=>BANK.push({t:'multi',topic,q,opts,a,why,...x});
const F=(topic,q,code,a,why,x)=>BANK.push({t:'fill',topic,q,code,a,why,...x});
const P=(topic,q,pairs,why,x)=>BANK.push({t:'match',topic,q,pairs,why,...x});
const TB={tables:BASE};

// relational model
M('model','In the relational model, which term means the number of tuples (rows) in a relation?',['Degree','Cardinality','Domain','Schema'],1,'Cardinality is rows. Degree is columns.');
M('model','Which term means the number of attributes (columns) in a relation?',['Cardinality','Degree','Domain','Tuple'],1,'Degree is columns. Cardinality is rows.');
M('model','In the relational model, a row is called a…',['Attribute','Tuple','Relation','Domain'],1,'Table = relation, row = tuple, column = attribute.');
M('model','Which is the relational-model word for a column?',['Tuple','Attribute','Record','Relation'],1,'Table = relation, row = tuple, column = attribute. "Record" and "field" are the programmer\'s words.');
M('model','The Member table below has what degree and cardinality?',['Degree 6, cardinality 7','Degree 7, cardinality 6','Degree 6, cardinality 6','Degree 7, cardinality 7'],0,'Six columns, so degree 6. Seven rows, so cardinality 7.',TB);
M('model','Which of these is a superkey of Member but NOT a candidate key?',['(MemberID, Name)','(MemberID)','(Tier)','(City)'],0,'(MemberID, Name) is unique, so it is a superkey, but Name is spare, so it is not minimal. (MemberID) alone is the candidate key. Tier and City repeat, so they are not keys at all.',TB);
P('model','Match each term to its definition.',[['Superkey','Any set of columns that uniquely identifies a row'],['Candidate key','A minimal superkey'],['Primary key','The candidate key chosen as the official identifier'],['Foreign key','A column referencing a key in another table']],'Superkey is the loose one (extra columns allowed). Candidate key is a superkey with nothing spare.');
X('model','Which statements about candidate and primary keys are correct?',['A primary key is chosen from the candidate keys.','A primary key column may be left NULL.','A table may have more than one candidate key.','Every candidate key must contain at least two columns.'],[0,2],'A primary key can never be NULL (entity integrity), and a candidate key can be a single column.');
X('model','Which statements about foreign keys and referential integrity are correct?',['A foreign key value must match an existing value in the referenced table, or be NULL.','A foreign key must always have the same name as the column it references.','Referential integrity allows a foreign key to point to a row that does not exist.','A foreign key usually references the primary key of another table.'],[0,3],'The names do not have to match, only the data types. Pointing at a missing row is exactly what referential integrity forbids.');
M('model','Entity integrity states that…',['no part of a primary key may be NULL','a foreign key must match a value in its parent table','every table must have a foreign key','every column must hold unique values'],0,'Entity integrity is about the primary key. The foreign key rule is referential integrity.');
M('model','Which statement about NULL is correct?',['It means the value is unknown or not applicable','It is the same as the number 0','It is the same as an empty string','It can never appear in a foreign key column'],0,'NULL is not 0 and not an empty string. A foreign key is allowed to be NULL.');
M('model','Who proposed the relational model?',['E.F. Codd at IBM, in 1970','Larry Ellison at Oracle, in 1977','Dennis Ritchie at Bell Labs, in 1972','Tim Berners-Lee at CERN, in 1989'],0,'Codd, IBM, 1970. SQL later came out of IBM\'s System R project.');
X('model','Which are disadvantages of the file-based approach?',['The same data is duplicated across files.','Programs break when a file\'s structure changes (data dependence).','It makes ad hoc queries easy.','It gives central control of data integrity.'],[0,1],'The last two are advantages of a database, not of separate files.');
M('model','A database is best described as…',['a shared collection of logically related data, together with a description of that data','a single large spreadsheet','a set of application programs that each manage their own files','any collection of unstructured text'],0,'"Shared", "logically related" and "self-describing" are the three key ideas.');

// ER
M('er','An entity that cannot exist without another entity, and has no identifier of its own, is a…',['Weak entity','Strong entity','Derived entity','Composite entity'],0,'Next of kin, or an order line: it only exists because of its parent.');
P('er','Match each attribute type to its example.',[['Composite','An address made of street, town and postcode'],['Multi-valued','A person\'s phone numbers'],['Derived','Age, worked out from date of birth'],['Simple','A surname']],'Composite = made of parts. Multi-valued = several values. Derived = calculated from another attribute.');
M('er','A relationship that involves three entity types has degree…',['ternary','binary','unary','many-to-many'],0,'Unary 1, binary 2, ternary 3. Many-to-many is a cardinality, not a degree.');
M('er','One customer can place many orders, and each order is placed by exactly one customer. This relationship is…',['1:N','1:1','N:M','unary'],0,'One customer to many orders.');
M('er','A student can join many societies, and a society has many students. The maximum cardinality is…',['N:M','1:N','1:1','0:1'],0,'Many on both sides.');
M('er','A minimum cardinality of 0 means that taking part in the relationship is…',['optional','mandatory','limited to one','limited to many'],0,'0 = optional (drawn as an oval). 1 = mandatory (drawn as a hash mark).');
M('er','How is a many-to-many relationship stored in a relational database?',['As a junction table holding a foreign key to each side','As a foreign key in either one of the two tables','By merging the two tables into one','It cannot be stored'],0,'The junction (link) table\'s two foreign keys together form its composite primary key.');
M('er','In the module\'s ER diagrams, an entity is drawn as a … and a relationship as a …',['rectangle, diamond','diamond, rectangle','oval, rectangle','rectangle, oval'],0,'Rectangles for entities, diamonds for relationships.');
M('er','"An ITEM must have a SUPPLIER, but a SUPPLIER does not have to supply an ITEM." Which is correct?',['Minimum cardinality is 1 on the SUPPLIER side and 0 on the ITEM side','Minimum cardinality is 0 on both sides','Maximum cardinality is 1 on both sides','It is a unary relationship'],0,'An item needs at least one supplier (mandatory, 1). A supplier may have no items (optional, 0).');

// normalisation
X('norm','Which statements about normal forms are correct?',['A relation can be in 3NF without being in 1NF.','2NF allows a non-key attribute to depend on part of a composite key.','3NF removes transitive dependencies between non-key attributes.','A relation in 1NF has only atomic values in each cell.'],[2,3],'Each form includes the one before it, and 2NF is exactly the form that bans partial dependencies.');
P('norm','Match each normal form to what it requires.',[['1NF','Atomic values, no repeating groups'],['2NF','No partial dependency on part of a composite key'],['3NF','No transitive dependency between non-key columns']],'1NF: one value per cell. 2NF: whole key. 3NF: nothing but the key.');
P('norm','Match each anomaly to its description.',[['Insertion anomaly','You cannot add one fact without also having another'],['Update anomaly','The same fact is in many rows and can become inconsistent'],['Deletion anomaly','Removing a row also loses a different fact']],'All three come from storing two kinds of fact in one table.');
X('norm','GymVisit(MemberID, VisitDate, ClassName, TrainerName, TrainerPhone). The composite primary key is (MemberID, VisitDate, ClassName), each visit has one trainer, and each trainer has a unique name and one phone number. Which statements are correct?',['VisitDate alone is a suitable primary key.','TrainerPhone depends on TrainerName, which is a transitive dependency.','Storing the same trainer\'s phone number in multiple visit rows can lead to an update anomaly.','The relation is already in 3NF as written.'],[1,2],'TrainerPhone depends on TrainerName, a non-key column, so the table is not in 3NF. Many visits share a date, so VisitDate alone is not unique.');
M('norm','What does the functional dependency X → Y mean?',['Two rows with the same X must have the same Y','Two rows with the same Y must have the same X','X is the primary key','X and Y are stored in different tables'],0,'"X determines Y". It does not work backwards.');
M('norm','A table in 1NF with a single-column primary key is automatically in…',['2NF','3NF','neither 2NF nor 3NF','no normal form'],0,'A partial dependency needs a composite key. With one key column there is no "part of the key".');
M('norm','Score(StudentNo, ModuleID, Marks, Convenor) has the key (StudentNo, ModuleID). Convenor depends only on ModuleID. This is a…',['partial dependency, which breaks 2NF','transitive dependency, which breaks 3NF','repeating group, which breaks 1NF','valid design in 3NF'],0,'Convenor depends on only part of the composite key.');
M('norm','Order(OrderNo, Customer, ContactPerson, Total) has the key OrderNo. ContactPerson depends on Customer. This is a…',['transitive dependency, which breaks 3NF','partial dependency, which breaks 2NF','repeating group, which breaks 1NF','valid design in 3NF'],0,'A non-key column depends on another non-key column. The fix is a separate Customer(Customer, ContactPerson) table.');
M('norm','A cell in the Module column contains "CO2102, CO2103". Which normal form does this break first?',['1NF','2NF','3NF','None'],0,'1NF needs one atomic value per cell.');
M('norm','Which pair of tables puts GymVisit into 3NF?',['Visit(MemberID, VisitDate, ClassName, TrainerName) and Trainer(TrainerName, TrainerPhone)','Visit(MemberID, VisitDate) and Class(ClassName, TrainerName, TrainerPhone)','Visit(MemberID, TrainerPhone) and Trainer(TrainerName, VisitDate, ClassName)','It cannot be split'],0,'Move the column that depends on a non-key column (TrainerPhone) into its own table, keyed by what it depends on (TrainerName).');

// SQL querying
P('sql','Match each SQL clause to what it does.',[['WHERE','Restricts rows before grouping'],['GROUP BY','Combines rows into groups'],['HAVING','Restricts groups after grouping'],['ORDER BY','Sorts the final result']],'WHERE works on rows, HAVING works on groups, and GROUP BY is the step between them.');
X('sql','Which statements about WHERE and HAVING are correct?',['SUM() can be used directly in the WHERE clause of the same query block to filter rows.','WHERE filters individual rows before grouping.','HAVING filters groups after GROUP BY has run.','HAVING filters individual rows before grouping takes place.'],[1,2],'Aggregates never go in WHERE.');
X('sql','Which statements about the ORDER BY and DISTINCT clauses are correct?',['DISTINCT removes duplicate rows from the result.','ORDER BY must always come before WHERE in a query.','ORDER BY … DESC sorts results from highest to lowest.','DISTINCT sorts the result into ascending order.'],[0,2],'ORDER BY comes last. DISTINCT only removes duplicates; it does not sort.');
F('sql','Complete the query to list each city once, with no duplicates.','SELECT ___ City FROM Member;',[['distinct']],'DISTINCT removes duplicates. * would mean "all columns".',TB);
F('sql','Complete the query to find members whose name contains the letters \'ar\'.','SELECT Name FROM Member WHERE Name ___ \'%ar%\';',[['like']],'= only matches the exact text. LIKE treats % as "any run of characters".',TB);
F('sql','Complete the query to show total spaces booked per class, highest first.','SELECT ClassName, SUM(Spaces) AS Total FROM Booking ___ ClassName ORDER BY Total ___;',[['group by'],['desc']],'"Per class" means GROUP BY. "Highest first" means DESC.',TB);
F('sql','Complete the query to show only tiers with more than 2 members.','SELECT Tier, COUNT(*) FROM Member GROUP BY Tier ___ COUNT(*) > 2;',[['having']],'The condition uses an aggregate and applies to groups, so it is HAVING, not WHERE.',TB);
F('sql','Complete the query to find members paying from 30 to 60 inclusive.','SELECT Name FROM Member WHERE MonthlyFee ___ 30 AND 60;',[['between']],'BETWEEN includes both ends.',TB);
F('sql','Complete the query to find members with no city recorded.','SELECT Name FROM Member WHERE City ___ NULL;',[['is']],'= NULL never matches anything. Test for NULL with IS NULL.');
F('sql','Complete the query to count the members.','SELECT ___(*) FROM Member;',[['count']],'COUNT(*) counts rows.');
F('sql','Complete the statement to remove the Booking table completely.','___ TABLE Booking;',[['drop']],'DROP removes the table. DELETE FROM only removes its rows.');
F('sql','Complete the statement to change member 4 to the Premium tier.','___ Member ___ Tier = \'Premium\' WHERE MemberID = 4;',[['update'],['set']],'UPDATE table SET column = value WHERE condition.');
F('sql','Complete the statement to add a new member.','___ ___ Member VALUES (8, \'Sam Lee\', \'Student\', 20, 2025, \'Derby\');',[['insert'],['into']],'INSERT INTO table VALUES (…).');
F('sql','Complete the query to sort members by fee, lowest first, written out explicitly.','SELECT Name, MonthlyFee FROM Member ___ MonthlyFee ___;',[['order by'],['asc']],'ORDER BY sorts. ASC is the default, but it can be written.');
M('sql','In a LIKE pattern, the underscore _ matches…',['exactly one character','any run of characters, including none','a single digit only','a literal underscore'],0,'_ is exactly one character. % is any run of characters.');
M('sql','Which pattern finds names with \'o\' as the second letter?',['\'_o%\'','\'%o%\'','\'o_%\'','\'%_o\''],0,'One character, then o, then anything.');
M('sql','What does this do?<br><code>UPDATE Member SET Tier = \'Premium\';</code>',['Changes every row in the table','Gives an error, because WHERE is missing','Changes only the first row','Changes nothing'],0,'WHERE is optional. Without it the UPDATE applies to every row.');
M('sql','What is the difference between <code>DELETE FROM t;</code> and <code>DROP TABLE t;</code>?',['DELETE removes all the rows but keeps the table; DROP removes the table itself','DELETE removes the table; DROP removes only the rows','They do the same thing','DELETE needs a WHERE clause; DROP does not'],0,'DELETE is DML and works on rows. DROP is DDL and removes the structure.');
P('sql','Match each SQL language group to its commands.',[['DDL','CREATE, ALTER, DROP'],['DML','SELECT, INSERT, UPDATE, DELETE'],['DCL','GRANT, REVOKE']],'Definition builds structure, manipulation works with data, control handles access.');
M('sql','A column is declared <code>NUMERIC(3,1)</code>. Which value can it store exactly?',['44.5','444.5','0.32','1234'],0,'Three digits in total, one of them after the decimal point.');
M('sql','Which is the correct order of clauses?',['SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY','SELECT, FROM, GROUP BY, WHERE, HAVING, ORDER BY','SELECT, WHERE, FROM, GROUP BY, ORDER BY, HAVING','FROM, SELECT, WHERE, HAVING, GROUP BY, ORDER BY'],0,'WHERE before GROUP BY, HAVING straight after it, ORDER BY last.');
M('sql','A row has Price = NULL. What does <code>WHERE Price &gt; 0</code> do with it?',['Leaves it out, because comparing with NULL gives UNKNOWN','Includes it','Gives an error','Treats the NULL as 0'],0,'Any comparison with NULL is UNKNOWN, and only TRUE rows are selected.');
M('sql','Which query gives the average monthly fee per city?',['SELECT City, AVG(MonthlyFee) FROM Member GROUP BY City;','SELECT City, AVG(MonthlyFee) FROM Member ORDER BY City;','SELECT City, AVG(MonthlyFee) FROM Member WHERE City;','SELECT DISTINCT City, MonthlyFee FROM Member;'],0,'"Per city" means GROUP BY City, with the aggregate in SELECT.',TB);
M('sql','ORDER BY with neither ASC nor DESC sorts…',['ascending','descending','in the order the rows were inserted','randomly'],0,'Ascending is the default.');
M('sql','What does <code>LIMIT 1</code> do at the end of a query with ORDER BY Total DESC?',['Keeps only the row with the largest Total','Keeps only rows where Total is 1','Sorts by the first column','Limits Total to one digit'],0,'The result is sorted highest first, then cut to its first row.');
M('sql','Which statement about aggregate functions is correct?',['COUNT, SUM, AVG, MIN and MAX each turn many rows into one value','They can only be used with GROUP BY','They can be used inside WHERE','AVG returns the middle value'],0,'Without GROUP BY they summarise the whole table. With it, each group.');

// subqueries
X('sub','Which statements about subqueries are correct?',['A subquery can never be used with an aggregate function.','A subquery must always return exactly one row.','A non-correlated subquery runs once, and its result is used by the outer query.','A subquery can appear in the WHERE clause of an outer query.'],[2,3],'Subqueries often contain aggregates, such as (SELECT AVG(…)), and a multiple-row subquery returns many rows.');
M('sub','<code>&gt; ALL (subquery)</code> means greater than…',['the maximum value the subquery returns','the minimum value the subquery returns','the average of the values','at least one of the values'],0,'More than every one of them is the same as more than the biggest.');
M('sub','<code>&gt; ANY (subquery)</code> means greater than…',['the minimum value the subquery returns','the maximum value the subquery returns','every value the subquery returns','the average of the values'],0,'More than at least one of them is the same as more than the smallest.');
M('sub','<code>= ANY</code> is equivalent to…',['IN','ALL','NOT IN','BETWEEN'],0,'Equal to at least one value in the list.');
M('sub','Three staff are managers. What happens?<br><code>SELECT * FROM Staff WHERE Salary &gt; (SELECT Salary FROM Staff WHERE Position = \'Manager\');</code>',['It fails: a single-row operator is used with a subquery that returns several rows','It compares with the highest manager salary','It compares with the lowest manager salary','It compares with the first manager found'],0,'&gt; on its own needs one value. With several rows use &gt; ANY or &gt; ALL.');
M('sub','In what order do a query and its (non-correlated) subquery run?',['The inner query runs first and its result is passed to the outer query','The outer query runs first','They run at the same time','Whichever is shorter runs first'],0,'Read nested queries inside-out.');
P('sub','Match each operator to its meaning.',[['> ANY','More than the minimum'],['< ANY','Less than the maximum'],['> ALL','More than the maximum'],['< ALL','Less than the minimum']],'ANY needs to beat just one value. ALL needs to beat every value.');
M('sub','Which operators can be used with a subquery that returns several rows?',['IN, ANY, ALL','=, &lt;, &gt;','LIKE, BETWEEN','Only ='],0,'=, &lt; and &gt; on their own are single-row operators.');

// joins
X('join','Which statements about JOINs are correct?',['A LEFT JOIN keeps all rows from the left table, using NULL where there is no match.','An INNER JOIN always returns more rows than a LEFT JOIN.','A RIGHT JOIN returns only the matching rows from both tables.','An INNER JOIN returns only rows that match in both tables.'],[0,3],'A RIGHT JOIN keeps every right row. An INNER JOIN never returns more rows than the LEFT JOIN of the same tables.');
P('join','Match each join to the rows it keeps.',[['INNER JOIN','Only rows that match in both tables'],['LEFT JOIN','All left rows, with NULL where there is no right match'],['RIGHT JOIN','All right rows, with NULL where there is no left match'],['FULL OUTER JOIN','All rows from both tables']],'"Left" is the table written before the word JOIN.');
M('join','MySQL has no FULL OUTER JOIN. How do you get the same result?',['LEFT JOIN … UNION … RIGHT JOIN','INNER JOIN … UNION … INNER JOIN','Use NATURAL JOIN','It is not possible'],0,'The left join gives all left rows, the right join all right rows, and UNION merges them.');
M('join','A NATURAL JOIN matches rows on…',['columns that have the same name in both tables','the primary keys only','the first column of each table','every column, by position'],0,'The shared column then appears once in the result.');
M('join','Members with no bookings appear in the result of…',['Member LEFT JOIN Booking','Member INNER JOIN Booking','Member RIGHT JOIN Booking','Member NATURAL JOIN Booking'],0,'LEFT JOIN keeps every Member row and fills the booking columns with NULL.',TB);

// keys in SQL
P('keys','Match each foreign key option to what happens when the parent row is deleted.',[['CASCADE','The matching child rows are deleted too'],['SET NULL','The child\'s foreign key becomes NULL'],['RESTRICT','The delete is refused while child rows exist']],'NO ACTION behaves the same as RESTRICT in MySQL.');
M('keys','In MySQL, the foreign key option NO ACTION behaves the same as…',['RESTRICT','CASCADE','SET NULL','SET DEFAULT'],0,'Both refuse the change to the parent row.');
M('keys','The table that contains the foreign key is called the…',['child table','parent table','junction table','master table'],0,'The child refers to the parent.');
X('keys','Which statements about primary keys are correct?',['A primary key must contain unique values.','A table can have several primary keys.','A primary key column cannot contain NULL.','A primary key must be a single column.'],[0,2],'One primary key per table, but it can be made of several columns (a composite key).');
M('keys','Someone inserts a Booking with MemberID 99. No member 99 exists. What happens?',['The insert is refused, because it breaks referential integrity','Member 99 is created automatically','The MemberID is stored as NULL','The insert succeeds'],0,'A foreign key value must match an existing parent row, or be NULL.',TB);
M('keys','A junction table has the composite primary key (AuthorID, BookID). Which is NOT allowed?',['The pair (1, 101) appearing on two rows','AuthorID 1 appearing on two rows','BookID 101 appearing on two rows','A row for (2, 101) and a row for (1, 101)'],0,'Each column may repeat. The combination may not.');

// ALTER TABLE
F('alter','Complete the statement to add an email column.','ALTER TABLE students ___ email VARCHAR(100);',[['add','add column']],'ALTER TABLE … ADD column datatype.');
F('alter','Complete the statement to remove the phone column.','ALTER TABLE Developer ___ COLUMN phone;',[['drop']],'DROP COLUMN takes just the column name.');
F('alter','Complete the statement to rename s_name to full_name.','ALTER TABLE students ___ COLUMN s_name ___ full_name;',[['rename'],['to']],'RENAME COLUMN old TO new.');
F('alter','Complete the statement to widen the title column.','ALTER TABLE modules ___ title VARCHAR(150) NOT NULL;',[['modify','modify column']],'MODIFY changes a column\'s definition, and must restate NOT NULL.');
M('alter','After <code>ALTER TABLE students ADD email VARCHAR(100);</code> what is in the email column of the existing rows?',['NULL','An empty string','0','The statement fails'],0,'ALTER changes the structure. UPDATE is what fills in data.');
M('alter','title is VARCHAR(60) NOT NULL. After <code>ALTER TABLE modules MODIFY title VARCHAR(150);</code> the column is…',['VARCHAR(150) and allows NULL','VARCHAR(150) NOT NULL','VARCHAR(60) NOT NULL','unchanged, because the statement fails'],0,'MODIFY replaces the whole definition. NOT NULL was not restated, so it is lost.');
M('alter','<code>ALTER TABLE students MODIFY email VARCHAR(100) NOT NULL;</code> fails when…',['a row already has NULL in email','the table has no rows','email is already VARCHAR(100)','the table has a primary key'],0,'Fill the NULLs in with UPDATE first, then add the rule.');
M('alter','A column was removed with DROP COLUMN. Can ROLLBACK bring it back?',['No: DDL commits immediately','Yes, always','Yes, within the same session','Only if a trigger exists'],0,'Back up before you drop.');

// GRANT / REVOKE / roles
X('grant','Which statements about database security and access control are correct?',['Showing detailed database error messages to users improves security.','REVOKE adds extra privileges to a user.','Storing credentials in protected environment variables is safer than hard-coding them.','GRANT gives a privilege to a user or role.'],[2,3],'Detailed errors reveal table and column names to attackers. REVOKE only ever takes away.');
F('grant','Complete the statement to let sarah read the grades table.','___ SELECT ON studyhub.grades ___ \'sarah\'@\'localhost\';',[['grant'],['to']],'GRANT what ON where TO who.');
F('grant','Complete the statement to take UPDATE on grades away from sarah.','___ UPDATE ON studyhub.grades ___ \'sarah\'@\'localhost\';',[['revoke'],['from']],'REVOKE what ON where FROM who.');
F('grant','Complete the statement to make a new role.','CREATE ___ \'ta_role\';',[['role']],'Then grant privileges to the role, and the role to people.');
M('grant','A newly created user has only the USAGE privilege. They can…',['log in, and nothing else','read every table','read and change their own database','create new users'],0,'USAGE means "no privileges" beyond connecting.');
M('grant','Which scope is the narrowest?',['studyhub.students (full_name)','studyhub.students','studyhub.*','*.*'],0,'Specific columns, then one table, then one database, then everything.');
M('grant','WITH GRANT OPTION lets the receiver…',['pass the privilege on to other accounts','keep the privilege permanently','use the privilege on every database','create roles'],0,'Use it rarely.');
M('grant','In MySQL: the DBA grants Ravi SELECT on grades WITH GRANT OPTION. Ravi grants SELECT to Hamza. The DBA then revokes SELECT from Ravi. Who can still SELECT from grades?',['Only Hamza','Both','Only Ravi','Neither'],0,'MySQL does not cascade revokes. Oracle does; PostgreSQL and SQL Server refuse unless you add CASCADE.');
M('grant','The principle of least privilege says…',['give every account the minimum access it needs to do its job','give every account full access, then remove what is misused','only the DBA should have an account','privileges should be granted to roles, never to users'],0,'It keeps both mistakes and breaches small.');
M('grant','Which statement gives a role to a person?',['GRANT \'ta_role\' TO \'sarah\'@\'localhost\';','GRANT \'ta_role\' ON studyhub.* TO \'sarah\'@\'localhost\';','CREATE ROLE \'ta_role\' FOR \'sarah\'@\'localhost\';','SET ROLE \'sarah\'@\'localhost\' = \'ta_role\';'],0,'Granting privileges to a role has ON. Granting a role to a person has no ON.');
M('grant','Which of these privileges can be limited to specific columns?',['SELECT','DROP','CREATE','DELETE'],0,'SELECT, INSERT, UPDATE and REFERENCES can be per column.');

// triggers
X('trig','Which statements about triggers are correct?',['An INSERT trigger can refer to OLD values.','A DELETE trigger can refer to OLD values.','NEW can only be modified in a BEFORE trigger.','A trigger must be called explicitly by name to run.'],[1,2],'An insert has no earlier row, so no OLD. Triggers fire automatically.');
M('trig','Which statement correctly creates a trigger that runs before a row is added to Booking?',['CREATE TRIGGER chk AFTER SELECT ON Booking …','CREATE BEFORE Booking TRIGGER chk …','CREATE TRIGGER chk BEFORE INSERT ON Booking FOR EACH ROW …','MAKE TRIGGER chk ON INSERT Booking …'],2,'CREATE TRIGGER name, then BEFORE or AFTER, the event, ON table, FOR EACH ROW. There is no SELECT trigger.');
P('trig','Match each trigger event to the row values it can see.',[['INSERT','NEW only'],['UPDATE','Both NEW and OLD'],['DELETE','OLD only']],'An insert has no earlier version; a delete has no later one.');
M('trig','You must stop marks above 100 from ever being saved. Which trigger timing?',['BEFORE, because it can stop the change','AFTER, because the data must exist first','Either: they behave the same','Neither: triggers cannot reject data'],0,'BEFORE is the gatekeeper: check, fix or stop.');
M('trig','Every mark change must be written to an audit table. Which trigger?',['AFTER UPDATE','BEFORE INSERT','BEFORE DELETE','AFTER SELECT'],0,'AFTER is the record keeper, and a change to an existing mark is an UPDATE.');
M('trig','One UPDATE statement changes 300 rows. A FOR EACH ROW trigger on that table fires…',['300 times','once','twice','never'],0,'Once per affected row.');
M('trig','Why is <code>DELIMITER //</code> used when creating some triggers?',['The body between BEGIN and END contains semicolons','Triggers cannot contain semicolons','It makes the trigger run faster','It is required for every SQL statement'],0,'Otherwise the first inner semicolon would end the CREATE TRIGGER early.');
M('trig','How do you change an existing trigger in MySQL?',['DROP TRIGGER, then CREATE TRIGGER again','ALTER TRIGGER','UPDATE TRIGGER','MODIFY TRIGGER'],0,'MySQL has no ALTER TRIGGER.');
M('trig','Inside a trigger, which statement rejects the change with an error?',['SIGNAL SQLSTATE \'45000\' SET MESSAGE_TEXT = \'…\';','RAISE ERROR \'…\';','THROW \'…\';','CANCEL;'],0,'SIGNAL raises the error and nothing is saved.');
M('trig','<code>IF(mark &gt;= 40, \'Pass\', \'Fail\')</code> is…',['a function that returns a value for each row in a query','a statement that can only be used inside a trigger','a way of changing the table\'s data','a constraint'],0,'IF() is the function. IF … THEN … END IF is the statement used inside triggers.');
F('trig','Complete the statement so the trigger runs before a row is added to Booking.','CREATE TRIGGER chk ___ INSERT ON Booking FOR EACH ___ SET NEW.Spaces = 1;',[['before'],['row']],'BEFORE or AFTER, then the event, ON the table, FOR EACH ROW.');
M('trig','For a simple rule such as "mark must be between 0 and 100", what is better than a trigger?',['A CHECK constraint','A second trigger','A subquery','A role'],0,'CHECK (mark BETWEEN 0 AND 100). Triggers are hidden behaviour and harder to debug.');
M('trig','Which statement about OLD is correct?',['It is always read-only','It can be changed in a BEFORE trigger','It exists in INSERT triggers','It holds the new version of the row'],0,'Only NEW can be set, and only in a BEFORE trigger.');

// security
M('sec','A login form builds its SQL by joining strings. An attacker types <code>\' OR \'1\'=\'1</code> as the username. The query…',['returns every user','returns an error','returns no rows','deletes the users table'],0,'\'1\'=\'1\' is always true, so the WHERE matches every row.');
M('sec','What is the single most effective fix for SQL injection?',['Parameterised queries','Hiding database error messages','Longer passwords','Renaming the tables'],0,'The others are extra layers. Parameterising stops it at the source.');
M('sec','Why do parameterised queries stop SQL injection?',['The SQL and the data are sent separately, so input can never become code','They encrypt the query','They remove quotes from the input','They run the query twice and compare'],0,'The database compiles the SQL first, then fills in the values as data.');
M('sec','How should passwords be stored?',['As a salted one-way hash, such as bcrypt','In plain text','Encrypted with a key kept in the code','Base64 encoded'],0,'A hash lets you check a login but cannot be turned back into the password.');
P('sec','Match each term to its meaning.',[['Authentication','Who are you?'],['Authorisation','What may you do?'],['Parameterised query','Sends the SQL and the data separately'],['Least privilege','The minimum access an account needs']],'Authentication is identity; authorisation is permissions.');
X('sec','A config file holding <code>$db_user = \'root\'</code> and <code>$db_pass = \'password123\'</code> was pushed to a public repository. Which are real problems?',['The secrets stay in the git history even if the file is deleted later.','The application connects as root.','The password has been hashed with bcrypt.','The database name is too short.'],[0,1],'Also: the password is weak and in plain text, and the file should have been in .gitignore.');
M('sec','The 2015 TalkTalk breach was caused by…',['SQL injection against an unpatched database','a stolen laptop','a power failure','an insider selling data'],0,'About 157,000 customers were affected and the ICO fined TalkTalk £400,000.');
M('sec','In an injection attack, what does <code>--</code> do?',['Comments out the rest of the original query','Deletes the table','Subtracts one from a value','Ends the database connection'],0,'So the attacker\'s SQL runs cleanly.');
X('sec','Which belong in a defence-in-depth approach?',['The application uses a limited database account.','Passwords are stored as hashes.','Full database errors are shown to users to help them.','The application connects as root for convenience.'],[0,1],'Layers that each limit the damage if another fails.');
M('sec','Why can a database be attacked through the application it trusts?',['It runs whatever SQL reaches it and cannot tell an honest request from an attack','Applications always have administrator rights','Databases cannot check passwords','SQL is not a secure language'],0,'So the application must never pass user input on as code.');

/* ---------- flashcards ---------- */
const CARDS=[
['model','Degree vs cardinality of a table','Degree = number of columns. Cardinality = number of rows.'],
['model','Superkey','Any set of columns that uniquely identifies a row. Extra columns are allowed.'],
['model','Candidate key','A minimal superkey: remove any column and it is no longer unique. A table can have several.'],
['model','Primary key','The candidate key chosen as the official identifier. One per table, unique, never NULL.'],
['model','Foreign key','A column that references a key (usually the primary key) of another table.'],
['model','Entity integrity','No part of a primary key may be NULL.'],
['model','Referential integrity','A foreign key must match an existing value in the referenced table, or be NULL.'],
['model','What does NULL mean?','Unknown or not applicable. Not 0, not an empty string.'],
['model','Relation, tuple, attribute','Table, row, column.'],
['er','Strong vs weak entity','Strong exists on its own. Weak depends on another entity and has no identifier of its own.'],
['er','Composite, multi-valued, derived attribute','Made of parts (address). Several values (phone numbers). Calculated from another (age from date of birth).'],
['er','Maximum vs minimum cardinality','Maximum: the most that can take part (1:1, 1:N, N:M). Minimum: must it take part? 0 optional, 1 mandatory.'],
['er','How do you store a many-to-many relationship?','A junction table with a foreign key to each side; the two together are its composite primary key.'],
['er','Unary, binary, ternary','Relationship degree: 1, 2 or 3 entity types taking part.'],
['norm','1NF','Every cell holds one atomic value. No repeating groups.'],
['norm','2NF','In 1NF, and no non-key column depends on only part of a composite key (no partial dependency).'],
['norm','3NF','In 2NF, and no non-key column depends on another non-key column (no transitive dependency).'],
['norm','The three anomalies','Insertion: cannot add one fact without another. Update: the same fact in many rows goes inconsistent. Deletion: removing a row loses another fact.'],
['norm','X → Y','X determines Y: two rows with the same X must have the same Y.'],
['norm','Why is GymVisit not in 3NF?','TrainerPhone depends on TrainerName, which is not a key: a transitive dependency.'],
['sql','Order of clauses','SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.'],
['sql','WHERE vs HAVING','WHERE filters rows before grouping, no aggregates. HAVING filters groups after grouping, with aggregates.'],
['sql','% and _ in LIKE','% is any run of characters. _ is exactly one character.'],
['sql','DISTINCT','Removes duplicate rows from the result. It does not sort.'],
['sql','DELETE vs DROP','DELETE FROM removes rows and keeps the table. DROP TABLE removes the table.'],
['sql','UPDATE with no WHERE','Changes every row in the table.'],
['sql','NULL in arithmetic and comparisons','Arithmetic gives NULL. A comparison gives UNKNOWN, so the row is not selected. Test with IS NULL.'],
['sql','DDL, DML, DCL','DDL: CREATE, ALTER, DROP. DML: SELECT, INSERT, UPDATE, DELETE. DCL: GRANT, REVOKE.'],
['sql','How to read a query to find its result','FROM, then WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.'],
['sub','Which runs first, inner or outer query?','The inner query. Its result is passed to the outer query.'],
['sub','> ANY and < ANY','> ANY: more than the minimum. < ANY: less than the maximum.'],
['sub','> ALL and < ALL','> ALL: more than the maximum. < ALL: less than the minimum.'],
['sub','= ANY','The same as IN.'],
['sub','Single-row operator with a multiple-row subquery','An error. Use IN, ANY or ALL when the subquery returns several rows.'],
['join','INNER JOIN','Only rows that match in both tables.'],
['join','LEFT JOIN','Every row of the left table; NULL where the right table has no match.'],
['join','FULL OUTER JOIN in MySQL','Not supported. Use LEFT JOIN … UNION … RIGHT JOIN.'],
['join','NATURAL JOIN','Joins on columns with the same name; that column appears once.'],
['keys','CASCADE, SET NULL, RESTRICT','Child rows follow the parent; child foreign key becomes NULL; the change is refused. NO ACTION = RESTRICT.'],
['keys','Child table vs parent table','The child holds the foreign key. The parent is the table it refers to.'],
['alter','The five ALTER TABLE forms','ADD, MODIFY, RENAME COLUMN old TO new, DROP COLUMN, RENAME TO.'],
['alter','What does MODIFY keep?','Nothing: it replaces the whole definition, so restate NOT NULL and DEFAULT.'],
['grant','GRANT and REVOKE syntax','GRANT what ON where TO who. REVOKE what ON where FROM who.'],
['grant','Principle of least privilege','Give every account the minimum access it needs, and nothing more.'],
['grant','The four steps for a role','CREATE ROLE; GRANT privileges ON … TO the role; GRANT the role TO the user; SET DEFAULT ROLE.'],
['grant','The grant chain in MySQL','Revoking from Ravi does not remove it from Hamza: MySQL does not cascade revokes.'],
['trig','NEW and OLD by event','INSERT: NEW only. UPDATE: both. DELETE: OLD only.'],
['trig','BEFORE vs AFTER','BEFORE checks, fixes or stops the change. AFTER records it. Only BEFORE can SET NEW.'],
['trig','CREATE TRIGGER syntax','CREATE TRIGGER name BEFORE|AFTER INSERT|UPDATE|DELETE ON table FOR EACH ROW body;'],
['trig','How does a trigger run?','Automatically when the data changes. You never call it.'],
['trig','How to reject a change in a trigger','SIGNAL SQLSTATE \'45000\' SET MESSAGE_TEXT = \'…\';'],
['sec','SQL injection','User input is glued into the SQL string, so what they type runs as code. \' OR \'1\'=\'1 returns every row.'],
['sec','The fix for SQL injection','Parameterised queries: SQL and data are sent separately.'],
['sec','Defence in depth','Parameterise, least privilege, hashed passwords, hidden errors, patching, audit triggers.'],
['sec','Authentication vs authorisation','Who are you? vs What may you do?'],
['sec','How to store passwords','A salted one-way hash (bcrypt, Argon2). Never plain text.'],
];

/* ---------- generated query questions ---------- */
const TIERS=['Premium','Standard','Student'], CITIES=['Leicester','Derby','Nottingham'], CLASSES=['Yoga','Spin','Boxing'];
function genData(){
  const m=NAMES.map((name,i)=>{const tier=pick(TIERS);return{id:i+1,name,tier,fee:FEE[tier],year:rnd(2020,2024),city:pick(CITIES)}});
  const booked=shuf([1,2,3,4,5,6,7]).slice(0,rnd(4,5));
  const classes=shuf([...CLASSES,...Array.from({length:5},()=>pick(CLASSES))]);
  const mids=shuf([...booked,...Array.from({length:8-booked.length},()=>pick(booked))]);
  const b=classes.map((cls,i)=>({id:i+1,mid:mids[i],cls,spaces:rnd(1,4),price:PRICE[cls],date:`2024-0${1+(i>>1)}-${String(rnd(10,28))}`}));
  return {m,b};
}
function numOpts(n,step=1){
  const c=shuf([-3,-2,-1,1,2,3].map(k=>n+k*step).filter(v=>v>=0)).slice(0,3);
  const opts=shuf([n,...c]); return {opts:opts.map(String),a:opts.indexOf(n)};
}
function nameOpts(correct,others){
  const opts=shuf([correct,...shuf([...new Set(others)].filter(o=>o!==correct)).slice(0,3)]);
  return {opts:opts.map(String),a:opts.indexOf(correct)};
}
const uniqueBest=(pairs,dir)=>{ // pairs [key,value]; returns the key with the unique extreme, or null on a tie
  const s=[...pairs].sort((x,y)=>dir*(x[1]-y[1])); return s.length>1&&s[0][1]===s[1][1]?null:s[0][0];
};
const GENS=[
 ['sql',d=>{ // COUNT with WHERE
   const city=pick(CITIES), tier=pick(TIERS), op=pick(['AND','OR','']);
   const f=op==='AND'?r=>r.city===city&&r.tier===tier:op==='OR'?r=>r.city===city||r.tier===tier:r=>r.city===city;
   const hit=d.m.filter(f);
   return {q:'How many does this return?',sql:`SELECT COUNT(*) FROM Member\nWHERE City = '${city}'${op?` ${op} Tier = '${tier}'`:''};`,...numOpts(hit.length),
     why:`Matching rows: ${hit.map(r=>r.name).join(', ')||'none'}.${op==='AND'?' AND needs both conditions true.':op==='OR'?' OR needs at least one condition true.':''}`};
 }],
 ['sql',d=>{ // GROUP BY ... HAVING
   const k=pick([1,2]), counts=TIERS.map(t=>[t,d.m.filter(r=>r.tier===t).length]).filter(c=>c[1]);
   const keep=counts.filter(c=>c[1]>k); if(keep.length!==1) return null;
   const right=`${keep[0][0]}, ${keep[0][1]}`;
   const o=nameOpts(right,[...counts.map(c=>`${c[0]}, ${c[1]}`),`${keep[0][0]}, ${keep[0][1]-1}`,'No rows',...TIERS.map(t=>`${t}, ${k}`)]);
   return {q:'What is returned by this query?',sql:`SELECT Tier, COUNT(*) AS n FROM Member\nGROUP BY Tier\nHAVING COUNT(*) > ${k};`,...o,
     why:`Members per tier: ${counts.map(c=>`${c[0]} ${c[1]}`).join(', ')}. HAVING keeps only groups with a count above ${k}.`};
 }],
 ['sql',d=>{ // highest / lowest spend per member
   const desc=Math.random()<.7, tot={}; d.b.forEach(r=>tot[r.mid]=(tot[r.mid]||0)+r.spaces*r.price);
   const pairs=Object.entries(tot).map(([k,v])=>[+k,v]), best=uniqueBest(pairs,desc?-1:1); if(best==null) return null;
   return {q:`Which MemberID does this return?`,sql:`SELECT MemberID, SUM(Spaces * PricePer) AS Total FROM Booking\nGROUP BY MemberID\nORDER BY Total ${desc?'DESC':'ASC'} LIMIT 1;`,...nameOpts(best,[...pairs.map(p=>p[0]),1,2,3,4,5,6,7]),
     why:`Spaces × PricePer added up per member: ${pairs.map(p=>`member ${p[0]} = ${p[1]}`).join(', ')}. ${desc?'DESC puts the largest first':'ASC puts the smallest first'}, and LIMIT 1 keeps that row.`};
 }],
 ['sql',d=>{ // most-booked class
   const tot=CLASSES.map(c=>[c,sum(d.b.filter(r=>r.cls===c).map(r=>r.spaces))]), best=uniqueBest(tot,-1); if(best==null) return null;
   return {q:'Which class does this return?',sql:`SELECT ClassName, SUM(Spaces) AS Total FROM Booking\nGROUP BY ClassName\nORDER BY Total DESC LIMIT 1;`,...nameOpts(best,[...CLASSES,'No rows']),
     why:`Total spaces per class: ${tot.map(t=>`${t[0]} ${t[1]}`).join(', ')}. The largest comes first and LIMIT 1 keeps it.`};
 }],
 ['sql',d=>{ // LIKE
   for(const p of shuf(['A%','T%','%r','%i','_o%','%ar%','%al%','%sh%','_i%','N%','%er','%m%'])){
     const re=s=>new RegExp('^'+p.replace(/%/g,'.*').replace(/_/g,'.')+'$',s);
     const hit=NAMES.filter(n=>re('i').test(n)); if(hit.length!==NAMES.filter(n=>re('').test(n)).length) continue;
     return {q:'How many names does this return?',sql:`SELECT Name FROM Member\nWHERE Name LIKE '${p}';`,...numOpts(hit.length),
       why:`% is any run of characters and _ is exactly one. Matches: ${hit.join(', ')||'none'}.`};
   } return null;
 }],
 ['sql',d=>{ // BETWEEN
   const a=rnd(2020,2022), b=a+rnd(1,2), hit=d.m.filter(r=>r.year>=a&&r.year<=b);
   return {q:'How many members does this return?',sql:`SELECT Name FROM Member\nWHERE JoinYear BETWEEN ${a} AND ${b};`,...numOpts(hit.length),
     why:`BETWEEN includes both ends, so ${a} and ${b} both count. Matches: ${hit.map(r=>r.name).join(', ')||'none'}.`};
 }],
 ['sql',d=>{ // DISTINCT
   const col=pick([['City','city'],['Tier','tier'],['JoinYear','year']]), n=new Set(d.m.map(r=>r[col[1]])).size;
   return {q:'How many rows does this return?',sql:`SELECT DISTINCT ${col[0]} FROM Member;`,...numOpts(n),
     why:`DISTINCT keeps each different value once: ${[...new Set(d.m.map(r=>r[col[1]]))].join(', ')}.`};
 }],
 ['sql',d=>{ // SUM with WHERE
   const city=pick(CITIES), hit=d.m.filter(r=>r.city===city); if(!hit.length) return null;
   return {q:'What value does this return?',sql:`SELECT SUM(MonthlyFee) FROM Member\nWHERE City = '${city}';`,...numOpts(sum(hit.map(r=>r.fee)),15),
     why:`Rows in ${city}: ${hit.map(r=>`${r.name} (${r.fee})`).join(', ')}. Added up: ${sum(hit.map(r=>r.fee))}.`};
 }],
 ['sub',d=>{ // compare with AVG
   const gt=Math.random()<.6, avg=sum(d.m.map(r=>r.fee))/7, hit=d.m.filter(r=>gt?r.fee>avg:r.fee<avg);
   return {q:'How many members are returned?',sql:`SELECT COUNT(*) FROM Member\nWHERE MonthlyFee ${gt?'>':'<'} (SELECT AVG(MonthlyFee) FROM Member);`,...numOpts(hit.length),
     why:`The inner query runs first: the fees add up to ${sum(d.m.map(r=>r.fee))}, and ÷ 7 is about ${avg.toFixed(1)}. Members paying ${gt?'more':'less'} than that: ${hit.map(r=>`${r.name} (${r.fee})`).join(', ')||'none'}.`};
 }],
 ['sub',d=>{ // NOT IN / IN
   const not=Math.random()<.6, ids=new Set(d.b.map(r=>r.mid)), hit=d.m.filter(r=>ids.has(r.id)!==not);
   return {q:'How many members does this return?',sql:`SELECT Name FROM Member\nWHERE MemberID ${not?'NOT IN':'IN'} (SELECT MemberID FROM Booking);`,...numOpts(hit.length),
     why:`The inner query gives the member IDs that appear in Booking: ${[...ids].sort().join(', ')}. ${not?'NOT IN keeps the members who are not in that list':'IN keeps the members who are in that list'}: ${hit.map(r=>r.name).join(', ')}.`};
 }],
 ['sub',d=>{ // ANY / ALL
   const two=shuf(CLASSES).slice(0,2), set=two.map(c=>PRICE[c]).sort((a,b)=>a-b), op=pick(['> ANY','> ALL','< ANY','< ALL']);
   const test={'> ANY':p=>p>set[0],'> ALL':p=>p>set[1],'< ANY':p=>p<set[1],'< ALL':p=>p<set[0]}[op];
   const means={'> ANY':`more than the minimum, ${set[0]}`,'> ALL':`more than the maximum, ${set[1]}`,'< ANY':`less than the maximum, ${set[1]}`,'< ALL':`less than the minimum, ${set[0]}`}[op];
   const hit=d.b.filter(r=>test(r.price));
   return {q:'How many bookings does this return?',sql:`SELECT * FROM Booking\nWHERE PricePer ${op} (SELECT PricePer FROM Booking\n                    WHERE ClassName IN ('${two[0]}', '${two[1]}'));`,...numOpts(hit.length),
     why:`The inner query returns the prices ${set[0]} and ${set[1]}. ${op} means ${means}. Bookings that pass: ${hit.map(r=>`${r.id} (${r.price})`).join(', ')||'none'}.`};
 }],
 ['join',d=>{ // rows from a join
   const kind=pick(['INNER','LEFT','LEFT','RIGHT']), none=d.m.filter(r=>!d.b.some(b=>b.mid===r.id));
   const n=kind==='LEFT'?8+none.length:8;
   return {q:'How many rows does this return?',sql:`SELECT * FROM Member\n${kind} JOIN Booking ON Member.MemberID = Booking.MemberID;`,...numOpts(n),
     why:kind==='LEFT'?`Every booking matches a member, giving 8 rows. LEFT JOIN also keeps the members with no booking (${none.map(r=>r.name).join(', ')}), one row each with NULLs: 8 + ${none.length} = ${n}.`
       :kind==='INNER'?`INNER JOIN keeps only matches. Each of the 8 bookings matches one member, so 8 rows. Members with no booking (${none.map(r=>r.name).join(', ')}) do not appear.`
       :`RIGHT JOIN keeps every row of the right table, Booking. All 8 bookings have a member, so 8 rows.`};
 }],
 ['join',d=>{ // join + WHERE
   const city=pick(CITIES), hit=d.b.filter(b=>d.m[b.mid-1].city===city);
   return {q:'What value does this return?',sql:`SELECT COUNT(*) FROM Member\nINNER JOIN Booking ON Member.MemberID = Booking.MemberID\nWHERE City = '${city}';`,...numOpts(hit.length),
     why:`Members in ${city}: ${d.m.filter(r=>r.city===city).map(r=>r.id).join(', ')||'none'}. Bookings made by those members: ${hit.map(b=>b.id).join(', ')||'none'}.`};
 }],
 ['join',d=>{ // bookings per member with LEFT JOIN: how many have 0
   const none=d.m.filter(r=>!d.b.some(b=>b.mid===r.id));
   return {q:'How many rows in the result have Bookings = 0?',sql:`SELECT Name, COUNT(BookingID) AS Bookings FROM Member\nLEFT JOIN Booking ON Member.MemberID = Booking.MemberID\nGROUP BY Name;`,...numOpts(none.length),
     why:`LEFT JOIN keeps members with no booking, and COUNT(BookingID) counts 0 for them because BookingID is NULL. Those members: ${none.map(r=>r.name).join(', ')}.`};
 }],
 ['sql',d=>{ // MAX / MIN with WHERE
   const tier=pick(TIERS), f=pick(['MAX','MIN']), hit=d.m.filter(r=>r.tier===tier); if(!hit.length) return null;
   const v=Math[f.toLowerCase()](...hit.map(r=>r.year));
   return {q:'What value does this return?',sql:`SELECT ${f}(JoinYear) FROM Member\nWHERE Tier = '${tier}';`,...numOpts(v),
     why:`${tier} members joined in: ${hit.map(r=>r.year).join(', ')}. ${f} picks the ${f==='MAX'?'latest':'earliest'}: ${v}.`};
 }],
 ['sql',d=>{ // <>
   const tier=pick(TIERS), hit=d.m.filter(r=>r.tier!==tier);
   return {q:'How many does this return?',sql:`SELECT COUNT(*) FROM Member\nWHERE Tier <> '${tier}';`,...numOpts(hit.length),
     why:`<> means "not equal to". Members who are not ${tier}: ${hit.map(r=>r.name).join(', ')||'none'}.`};
 }],
 ['sql',d=>{ // IN list
   const two=shuf(CITIES).slice(0,2), hit=d.m.filter(r=>two.includes(r.city));
   return {q:'How many members does this return?',sql:`SELECT Name FROM Member\nWHERE City IN ('${two[0]}', '${two[1]}');`,...numOpts(hit.length),
     why:`IN matches either value in the list. Matches: ${hit.map(r=>r.name).join(', ')||'none'}.`};
 }],
 ['sql',d=>{ // arithmetic in WHERE
   const k=pick([15,20,24,30]), hit=d.b.filter(r=>r.spaces*r.price>k);
   return {q:'How many bookings does this return?',sql:`SELECT * FROM Booking\nWHERE Spaces * PricePer > ${k};`,...numOpts(hit.length),
     why:`Spaces × PricePer for each booking: ${d.b.map(r=>`booking ${r.id} = ${r.spaces*r.price}`).join(', ')}. Above ${k}: ${hit.length}. Exactly ${k} does not count.`};
 }],
 ['sql',d=>{ // SUM with WHERE on Booking
   const cls=pick(CLASSES), hit=d.b.filter(r=>r.cls===cls), t=sum(hit.map(r=>r.spaces));
   return {q:'What value does this return?',sql:`SELECT SUM(Spaces) FROM Booking\nWHERE ClassName = '${cls}';`,...numOpts(t),
     why:`The ${cls} bookings have spaces ${hit.map(r=>r.spaces).join(' + ')} = ${t}.`};
 }],
 ['sql',d=>{ // rows from GROUP BY
   const ids=[...new Set(d.b.map(r=>r.mid))].sort();
   return {q:'How many rows does this return?',sql:`SELECT MemberID, COUNT(*) FROM Booking\nGROUP BY MemberID;`,...numOpts(ids.length),
     why:`GROUP BY gives one row for each different MemberID in Booking: ${ids.join(', ')}. Members with no booking are not in this table at all.`};
 }],
 ['sql',d=>{ // HAVING on bookings per member
   const k=pick([2,3]), n={}; d.b.forEach(r=>n[r.mid]=(n[r.mid]||0)+1);
   const hit=Object.entries(n).filter(e=>e[1]>=k);
   return {q:'How many rows does this return?',sql:`SELECT MemberID, COUNT(*) FROM Booking\nGROUP BY MemberID\nHAVING COUNT(*) >= ${k};`,...numOpts(hit.length),
     why:`Bookings per member: ${Object.entries(n).map(e=>`member ${e[0]} has ${e[1]}`).join(', ')}. HAVING keeps the groups with ${k} or more.`};
 }],
 ['sql',d=>{ // COUNT(DISTINCT)
   const k=pick([2,3]), hit=[...new Set(d.b.filter(r=>r.spaces>=k).map(r=>r.cls))];
   return {q:'What value does this return?',sql:`SELECT COUNT(DISTINCT ClassName) FROM Booking\nWHERE Spaces >= ${k};`,...numOpts(hit.length),
     why:`Bookings with ${k} or more spaces are for: ${hit.join(', ')||'no classes'}. COUNT(DISTINCT ...) counts each different class once.`};
 }],
 ['sql',d=>{ // ORDER BY name within a city
   const city=pick(CITIES), desc=Math.random()<.5, hit=d.m.filter(r=>r.city===city).map(r=>r.name).sort(); if(hit.length<2) return null;
   const right=desc?hit[hit.length-1]:hit[0];
   return {q:'Which name does this return?',sql:`SELECT Name FROM Member\nWHERE City = '${city}'\nORDER BY Name ${desc?'DESC ':''}LIMIT 1;`,...nameOpts(right,NAMES),
     why:`Members in ${city}, A to Z: ${hit.join(', ')}. ${desc?'DESC reverses that, so the last one comes first':'Ascending is the default, so the first one stays first'}, and LIMIT 1 keeps it.`};
 }],
 ['sql',d=>{ // city with most members
   const n=CITIES.map(c=>[c,d.m.filter(r=>r.city===c).length]), best=uniqueBest(n,-1); if(best==null) return null;
   return {q:'Which city does this return?',sql:`SELECT City, COUNT(*) AS n FROM Member\nGROUP BY City\nORDER BY n DESC LIMIT 1;`,...nameOpts(best,[...CITIES,'No rows']),
     why:`Members per city: ${n.map(c=>`${c[0]} ${c[1]}`).join(', ')}. The biggest count comes first and LIMIT 1 keeps it.`};
 }],
 ['sub',d=>{ // = (SELECT MAX/MIN)
   const f=pick(['MAX','MIN']), v=Math[f.toLowerCase()](...d.m.map(r=>r.year)), hit=d.m.filter(r=>r.year===v);
   return {q:'How many names does this return?',sql:`SELECT Name FROM Member\nWHERE JoinYear = (SELECT ${f}(JoinYear) FROM Member);`,...numOpts(hit.length),
     why:`The inner query runs first and gives ${v}. Members who joined in ${v}: ${hit.map(r=>r.name).join(', ')}.`};
 }],
 ['sub',d=>{ // IN with a condition inside
   const cls=pick(CLASSES), ids=[...new Set(d.b.filter(r=>r.cls===cls).map(r=>r.mid))].sort();
   return {q:'What value does this return?',sql:`SELECT COUNT(*) FROM Member\nWHERE MemberID IN (SELECT MemberID FROM Booking\n                   WHERE ClassName = '${cls}');`,...numOpts(ids.length),
     why:`The inner query gives the members who booked ${cls}: ${ids.join(', ')}. A member who booked it twice is still one member.`};
 }],
 ['join',d=>{ // LEFT JOIN ... IS NULL
   const none=d.m.filter(r=>!d.b.some(b=>b.mid===r.id));
   return {q:'How many names does this return?',sql:`SELECT Name FROM Member\nLEFT JOIN Booking ON Member.MemberID = Booking.MemberID\nWHERE BookingID IS NULL;`,...numOpts(none.length),
     why:`LEFT JOIN keeps members with no booking and fills the booking columns with NULL. WHERE BookingID IS NULL keeps only those: ${none.map(r=>r.name).join(', ')}.`};
 }],
 ['join',d=>{ // join + GROUP BY, best city
   const tot=CITIES.map(c=>[c,sum(d.b.filter(b=>d.m[b.mid-1].city===c).map(b=>b.spaces))]).filter(t=>t[1]>0), best=uniqueBest(tot,-1);
   if(tot.length<2||best==null) return null;
   return {q:'Which city does this return?',sql:`SELECT City, SUM(Spaces) AS Total FROM Member\nINNER JOIN Booking ON Member.MemberID = Booking.MemberID\nGROUP BY City\nORDER BY Total DESC LIMIT 1;`,...nameOpts(best,[...CITIES,'No rows']),
     why:`Each booking takes the city of its member. Spaces per city: ${tot.map(t=>`${t[0]} ${t[1]}`).join(', ')}. The largest comes first.`};
 }],
 ['join',d=>{ // join with two conditions
   const tier=pick(TIERS), cls=pick(CLASSES), hit=d.b.filter(b=>d.m[b.mid-1].tier===tier&&b.cls===cls);
   return {q:'What value does this return?',sql:`SELECT COUNT(*) FROM Member\nINNER JOIN Booking ON Member.MemberID = Booking.MemberID\nWHERE Tier = '${tier}' AND ClassName = '${cls}';`,...numOpts(hit.length),
     why:`${tier} members: ${d.m.filter(r=>r.tier===tier).map(r=>r.id).join(', ')||'none'}. ${cls} bookings made by them: ${hit.map(b=>b.id).join(', ')||'none'}.`};
 }],
];
function gen(topic){
  const pool=GENS.filter(g=>!topic||g[0]===topic);
  for(;;){const d=genData(), g=pick(pool), q=g[1](d); if(q&&new Set(q.opts).size===q.opts.length) return {t:'mc',topic:g[0],tables:d,fixed:true,...q}}
}

/* ---------- generated "complete the query" questions ---------- */
const FILLGENS=[
 ()=>{const c=pick(['City','Tier','JoinYear']);return['sql',`Complete the query to list each ${c} once, with no duplicates.`,`SELECT ___ ${c} FROM Member;`,[['distinct']],'DISTINCT removes duplicate rows from the result.']},
 ()=>{const f=pick(['an','ar','al','sh']);return['sql',`Complete the query to find members whose name contains the letters '${f}'.`,`SELECT Name FROM Member WHERE Name ___ '%${f}%';`,[['like']],'Patterns with % and _ only work with LIKE. = would look for the literal text.']},
 ()=>{const l=pick(['T','A','N','G']);return['sql',`Complete the query to find members whose name starts with ${l}.`,`SELECT Name FROM Member WHERE Name ___ '${l}%';`,[['like']],`'${l}%' is a pattern (${l} then anything), so it needs LIKE.`]},
 ()=>['sql','Complete the query to show total spaces booked per class, highest first.','SELECT ClassName, SUM(Spaces) AS Total FROM Booking ___ ClassName ORDER BY Total ___;',[['group by'],['desc']],'"Per class" means GROUP BY ClassName. "Highest first" means DESC.'],
 ()=>{const c=pick(['Tier','City']);return['sql',`Complete the query to show the number of members in each ${c.toLowerCase()}.`,`SELECT ${c}, ___(*) AS n FROM Member ___ ${c};`,[['count'],['group by']],'COUNT(*) counts rows; "in each" means GROUP BY.']},
 ()=>{const k=pick([1,2]);return['sql',`Complete the query to show only the tiers with more than ${k} member${k>1?'s':''}.`,`SELECT Tier, COUNT(*) FROM Member GROUP BY Tier ___ COUNT(*) > ${k};`,[['having']],'A condition on a group, with an aggregate in it, goes in HAVING. WHERE cannot hold COUNT(*).']},
 ()=>{const c=pick(['Leicester','Derby','Nottingham']);return['sql',`Complete the query to list the members who live in ${c}.`,`SELECT Name FROM Member ___ City = '${c}';`,[['where']],'WHERE chooses rows by a condition.']},
 ()=>{const[f,w]=pick([['avg','the average monthly fee'],['max','the highest monthly fee'],['min','the lowest monthly fee'],['sum','the total of all monthly fees'],['count','how many monthly fees are recorded']]);return['sql',`Complete the query to show ${w}.`,'SELECT ___(MonthlyFee) FROM Member;',[[f]],'The five aggregates are COUNT, SUM, AVG, MAX and MIN.']},
 ()=>{const a=rnd(2020,2022),b=a+rnd(1,2);return['sql',`Complete the query to list members who joined from ${a} to ${b}, both years included.`,`SELECT Name FROM Member WHERE JoinYear ___ ${a} ___ ${b};`,[['between'],['and']],'BETWEEN a AND b includes both ends.']},
 ()=>['sql','Complete the query to list members who live in Derby or Nottingham, using a list of values.',"SELECT Name FROM Member WHERE City ___ ('Derby', 'Nottingham');",[['in']],'IN matches any value in the list.'],
 ()=>{const c=pick(['Name','JoinYear','MonthlyFee']);return['sql',`Complete the query to list the members sorted by ${c}.`,`SELECT Name FROM Member ___ ${c};`,[['order by']],'ORDER BY sorts the final result, ascending unless you add DESC.']},
 ()=>['sql','Complete the query to return only the single most expensive booking.','SELECT * FROM Booking ORDER BY PricePer DESC ___ 1;',[['limit']],'LIMIT 1 keeps only the first row after sorting.'],
 ()=>['sql','Complete the query to show Students who joined in 2024.',"SELECT Name FROM Member WHERE Tier = 'Student' ___ JoinYear = 2024;",[['and']],'Both conditions must be true, so AND.'],
 ()=>['sql','Complete the query to show the total spend for each member.','SELECT MemberID, ___(Spaces * PricePer) AS Total FROM Booking GROUP BY ___;',[['sum'],['memberid']],'SUM adds up the spend, and "for each member" means GROUP BY MemberID.'],
 ()=>['sql','Complete the query so the count column is called n.','SELECT COUNT(*) ___ n FROM Member;',[['as']],'AS renames a column in the result.'],
 ()=>['sql','Complete the query to find members with no city recorded.','SELECT Name FROM Member WHERE City ___;',[['is null']],'Test for NULL with IS NULL, never = NULL.'],
 ()=>['sql','Complete the statement to move member 4 to the Premium tier.',"UPDATE Member ___ Tier = 'Premium' ___ MemberID = 4;",[['set'],['where']],'UPDATE table SET column = value WHERE condition. Without the WHERE every row changes.'],
 ()=>['sql','Complete the statement to remove booking 8.','___ Booking WHERE BookingID = 8;',[['delete from']],'DELETE FROM removes rows. DROP would remove the whole table.'],
 ()=>['sql','Complete the statement to add a new member.',"___ Member VALUES (8, 'Sam Lee', 'Student', 20, 2025, 'Derby');",[['insert into']],'INSERT INTO table VALUES (...) adds a row.'],
 ()=>['join',"Complete the query to show each member's name beside the classes they booked.",'SELECT Name, ClassName FROM Member INNER ___ Booking ___ Member.MemberID = Booking.MemberID;',[['join'],['on']],'INNER JOIN ... ON gives the matching condition.'],
 ()=>['join','Complete the query to list every member, including those with no bookings.','SELECT Name, ClassName FROM Member ___ JOIN Booking ON Member.MemberID = Booking.MemberID;',[['left','left outer']],'LEFT JOIN keeps every row of the left table (Member), with NULLs where there is no booking.'],
 ()=>['sub','Complete the query to list the members who have no bookings.','SELECT Name FROM Member WHERE MemberID ___ (SELECT MemberID FROM Booking);',[['not in']],'The inner query lists the members who have booked. NOT IN keeps everyone else.'],
 ()=>{const all=Math.random()<.5;return['sub',`Complete the query to find bookings priced higher than ${all?'every one':'at least one'} of the Yoga and Spin prices.`,"SELECT * FROM Booking WHERE PricePer > ___ (SELECT PricePer FROM Booking WHERE ClassName IN ('Yoga', 'Spin'));",[all?['all']:['any','some']],all?'> ALL means more than every value, so more than the maximum.':'> ANY means more than at least one value, so more than the minimum.']},
 ()=>['sub','Complete the query to count members paying more than the average fee.','SELECT COUNT(*) FROM Member WHERE MonthlyFee > (___ AVG(MonthlyFee) ___ Member);',[['select'],['from']],'A subquery is a full SELECT ... FROM in brackets. It runs first.'],
 ()=>{const t=pick(['Student','Premium','Standard']);return['sql',`Complete the query to list every member who is not ${t}.`,`SELECT Name FROM Member WHERE Tier ___ '${t}';`,[['<>','!=']],'<> means "not equal to" (!= also works in MySQL).']},
 ()=>['sql','Complete the query to find members whose name does not start with A.',"SELECT Name FROM Member WHERE Name ___ 'A%';",[['not like']],'NOT LIKE keeps the rows that do not fit the pattern.'],
 ()=>['sql','Complete the query to find members who do have a city recorded.','SELECT Name FROM Member WHERE City ___;',[['is not null']],'IS NOT NULL. You can never test NULL with = or <>.'],
 ()=>['sql','Complete the query to show members who live in Leicester or in Derby.',"SELECT Name FROM Member WHERE City = 'Leicester' ___ City = 'Derby';",[['or']],'Either condition is enough, so OR.'],
 ()=>['sql','Complete the query to count how many different cities members live in.','SELECT COUNT(___ City) FROM Member;',[['distinct']],'COUNT(DISTINCT City) counts each different city once.'],
 ()=>['sql','Complete the pattern to find names whose second letter is o. Type the single wildcard character.',"SELECT Name FROM Member WHERE Name LIKE '___o%';",[['_']],'_ stands for exactly one character. % would allow any number.'],
 ()=>['sql','Complete the pattern to find names that end with r. Type the single wildcard character.',"SELECT Name FROM Member WHERE Name LIKE '___r';",[['%']],'% stands for any run of characters, including none.'],
 ()=>['sql','Complete the query to list members with the lowest fee first, stating the direction.','SELECT Name FROM Member ORDER BY MonthlyFee ___;',[['asc']],'ASC is ascending, lowest first. It is also the default.'],
 ()=>['sql','Complete the query to list members with the newest joiners first.','SELECT Name FROM Member ___ JoinYear ___;',[['order by'],['desc']],'ORDER BY sorts, and DESC puts the largest year first.'],
 ()=>['sql','Complete the query to show every column of the Member table.','SELECT ___ FROM Member;',[['*']],'* means all columns.'],
 ()=>['sql','Complete the query to show the three most expensive bookings.','SELECT * FROM Booking ___ PricePer DESC ___ 3;',[['order by'],['limit']],'Sort first with ORDER BY, then LIMIT keeps the first three.'],
 ()=>['sql','Complete the query to show only the classes with more than 5 spaces booked in total.','SELECT ClassName FROM Booking GROUP BY ClassName ___ ___(Spaces) > 5;',[['having'],['sum']],'A condition on a group total is HAVING SUM(...). WHERE cannot hold an aggregate.'],
 ()=>['sql','Complete the query to count the bookings made for Yoga.',"SELECT ___(*) FROM Booking ___ ClassName = 'Yoga';",[['count'],['where']],'COUNT(*) counts rows; WHERE picks which rows.'],
 ()=>['join','Complete the query to list every booking, even if its member were missing.','SELECT Name, ClassName FROM Member ___ JOIN Booking ON Member.MemberID = Booking.MemberID;',[['right','right outer']],'RIGHT JOIN keeps every row of the right table, Booking.'],
 ()=>['join','Complete the query to show how many bookings each member has, keeping members with none.','SELECT Name, COUNT(BookingID) FROM Member ___ JOIN Booking ON Member.MemberID = Booking.MemberID ___ Name;',[['left','left outer'],['group by']],'LEFT JOIN keeps members with no booking; GROUP BY Name gives one count per member.'],
 ()=>['sub','Complete the query to list the members who have at least one booking.','SELECT Name FROM Member WHERE MemberID ___ (SELECT MemberID FROM Booking);',[['in','= any','=any','= some','=some']],'IN checks the value against the list the subquery returns. = ANY means the same.'],
 ()=>['sub','Complete the query to find the member or members who joined most recently.','SELECT Name FROM Member WHERE JoinYear = (SELECT ___(JoinYear) FROM Member);',[['max']],'The inner query finds the latest year with MAX, then the outer query matches it.'],
 ()=>['keys','Complete the line that links Booking.MemberID to the Member table.','___ KEY (MemberID) ___ Member (MemberID)',[['foreign'],['references']],'FOREIGN KEY (column) REFERENCES parent (column).'],
 ()=>['keys','Complete the line so that deleting a member also deletes their bookings.','FOREIGN KEY (MemberID) REFERENCES Member (MemberID) ON DELETE ___',[['cascade']],'CASCADE passes the delete on to the child rows.'],
 ()=>['alter','Complete the statement to add an email column to Member.','ALTER TABLE Member ___ email VARCHAR(100);',[['add','add column']],'ALTER TABLE ... ADD creates a new column, NULL in every existing row.'],
 ()=>['alter','Complete the statement to remove the City column from Member.','ALTER TABLE Member ___ COLUMN City;',[['drop']],'ALTER TABLE ... DROP COLUMN removes a column.'],
 ()=>['grant',"Complete the statement to let sam read the Member table.","GRANT SELECT ___ gym.Member ___ 'sam'@'localhost';",[['on'],['to']],'GRANT what ON where TO who.'],
 ()=>['grant',"Complete the statement to take the UPDATE privilege away from sam.","___ UPDATE ON gym.Member ___ 'sam'@'localhost';",[['revoke'],['from']],'REVOKE what ON where FROM who.'],
 ()=>['trig','Complete the trigger header so it runs before each new booking is added.','CREATE TRIGGER chk ___ INSERT ON Booking FOR EACH ___',[['before'],['row']],'BEFORE INSERT ON table FOR EACH ROW.'],
];
function genFill(f){const[topic,q,code,a,why]=(f||pick(FILLGENS))(); return{t:'fill',topic,q,code,a,why,tables:BASE}}
