// extends co2101
// CO2101 final exam (the whole module). Loaded AFTER ../co2101/kit.js: that file supplies the networking half and the
// helpers (M, X, F, P, S, numQ, strQ, genFrom...); this one adds the operating systems half and the exam-shaped mock.
// Anything that reads a kit.js without a page (home page panel, marking server bundle) sees the first line and loads co2101 first.
// scripts/test-co2101-final.mjs re-works every calculated answer a second way.
Object.assign(KIT,{id:'co2101-final',title:'CO2101 Final Exam',drillName:'Practice drill',
  weeks:[['Week 11: operating systems and processes',['proc','shell']],['Week 12: CPU scheduling',['sched']],['Week 13: memory virtualisation',['mem']],
    ['Week 14: file systems',['fs']],['Week 15: concurrency',['conc']],
    ['Weeks 17 and 18: networks, physical and data link',['intro','link','cmd']],['Week 19: network layer',['ip','frag','route']],['Week 20: transport, application, sockets',['trans','app','sock']]],
  drillIntro:'Freshly generated every time: scheduling timelines, address translation, fragments, interleaved threads and subnets. Work each one out on paper before you answer.',
  mockNote:'Laid out like the real paper: Section A is 20 multiple-choice questions across the whole module, Section B is applied (scheduling, virtual memory, MTU, concurrency, sockets) and you type the numbers. The real exam is 2 hours for 50 marks and has one written answer, which nothing here can mark: practise that at the end of the notes and give it 20 minutes.',
  fillHint:'Type the missing word exactly as it appears in the code.',
  mockSize:[40,100,18,45], mockOrdered:true,
  wordBank:[...KIT.wordBank,'acquire','release','start','join','Lock','Thread','with','target','chmod','fork','wait','kill','getpid','getppid','execvp','args','read','echo','then','fi','done','do'],
  mock:full=>{ const os=['proc','shell','sched','mem','fs','conc'], net=['intro','link','cmd','ip','route','trans','app','sock'];
    const mcq=(topics,n)=>shuf(BANK.filter(q=>(q.t==='mc'||q.t==='multi')&&topics.includes(q.topic))).slice(0,n);
    const num=(t,n)=>genSet(t,4*n+4).map(typedQ).filter(q=>q.t==='fill'||level==='easy').slice(0,n), code=(t,n)=>shuf(FILLGENS.map(f=>genFill(f)).filter(q=>q.topic===t&&!q.calc)).slice(0,n);
    return full
      ?[...mcq(os,11),...mcq(net,9), ...num('sched',4),...num('mem',4),...num('frag',3),...num('proc',1),...num('conc',2),...code('conc',2),...code('proc',1),...code('sock',3)]
      :[...mcq(os,6),...mcq(net,4), ...num('sched',2),...num('mem',2),...num('frag',1),...num('conc',1),...code('conc',1),...code('sock',1)] }});
// Section B wants the number typed. The networking generators carry no typed form, so a plain number is read off their
// right option. On Easy the options stay, and so do they when the answer is not a number.
const typedQ=q=>{ const right=String(q.opts[q.a]), typed=q.typed||(/^[\d,]+$/.test(right)?[...new Set([right.replace(/,/g,''),right])]:null);
  return typed&&level!=='easy'?{...q,t:'fill',code:'Answer: ___',a:[typed.map(norm)],show:[typed[0]],hint:/^[\d.]+$/.test(typed[0])?'Enter the number only.':'Enter the name only.'}:q };

{ const net={...TOPICS}; Object.keys(TOPICS).forEach(k=>delete TOPICS[k]);
  Object.assign(TOPICS,{proc:'Operating systems and processes',sched:'CPU scheduling',mem:'Memory virtualisation',fs:'File systems',conc:'Concurrency',shell:'Linux shell and scripts'},net);
  Object.keys(SECTION_TOPIC).forEach(k=>delete SECTION_TOPIC[k]);
  Object.assign(SECTION_TOPIC,{1:'proc',2:'sched',3:'mem',4:'fs',5:'conc',6:'shell'}) }

/* ---------- question bank: operating systems ---------- */
// Week 11: the OS and processes
M('proc','Which pair best sums up what an operating system does?',['Shares out the hardware, and gives programs services so they need not drive it themselves','Compiles programs, and stores their source code','Connects networks, and assigns IP addresses','Runs one program at a time, and shuts down when it ends'],0,'Resource manager (who gets the CPU, memory and devices, and when) plus service provider (open, read, write, run).');
M('proc','You open the same text editor three times. How many programs and how many processes is that?',['One program, three processes','Three programs, one process','Three programs, three processes','One program, one process'],0,'The program is one passive file on disk. Every launch makes a new running instance with its own state.');
M('proc','What does a process have that the program file on disk does not?',['An execution state: program counter, registers and a stack','Machine instructions','Global data','A filename'],0,'Code and initial data are in the file already. What makes a process active is its execution state.');
P('proc','Match each region of a process\'s memory to what it holds.',[['Text (code)','Machine instructions, read only'],['Data','Global and static variables'],['Heap','Memory asked for while running'],['Stack','Function calls and local variables']],'From low addresses to high: text, data, heap (grows up), free gap, stack (grows down).');
M('proc','In the usual layout of an address space, how do the heap and the stack grow?',['Heap towards higher addresses, stack towards lower ones','Both towards higher addresses','Heap towards lower addresses, stack towards higher ones','Neither can grow'],0,'They grow towards each other into the free gap between them.');
P('proc','Match each event to the state change it causes.',[['The scheduler picks the process','Ready → Running'],['Its time slice runs out','Running → Ready'],['It asks to read from disk','Running → Waiting'],['The disk read finishes','Waiting → Ready']],'After I/O a process goes back to Ready and queues for the CPU; it never jumps straight to Running.');
M('proc','A process is Waiting for a key press. The key is pressed. What state is it in next?',['Ready','Running','Terminated','Still Waiting until its time slice ends'],0,'The event only makes it able to run. The scheduler still has to choose it.');
M('proc','Which state change can never happen directly?',['Waiting → Running','Ready → Running','Running → Waiting','Running → Ready'],0,'A waiting process must pass through Ready first.');
M('proc','One CPU core, five processes, none of them waiting for anything. How many are in the Running state at one instant?',['1','5','0','2'],0,'One core runs one process at any instant. The other four are Ready.');
X('proc','Which of these are kept in a process control block (PCB)?',['Process ID and state','Program counter and registers','Open files','The full source code of the program'],[0,1,2],'The PCB is the OS\'s record of a process: everything needed to manage it and pick up where it left off.');
M('proc','What is a zombie process?',['One that has finished, but whose parent has not yet collected its exit status','One stuck in an infinite loop','One waiting for a lock that never comes free','One running without a parent'],0,'It is not running. Only its entry in the process table remains, until the parent calls wait().');
M('proc','How is a zombie removed from the process table?',['Its parent collects the exit status, for example with wait()','The scheduler gives it one last time slice','The user presses Ctrl+C on it','It is moved to the Ready queue'],0,'Once the status has been read the entry has no more use.');
M('proc','What happens in a context switch?',['The OS saves the running process\'s CPU state and restores another\'s','A process moves from user mode to kernel mode and back','The OS copies a whole program from disk to RAM','The CPU changes its clock speed'],0,'Save (to the PCB), switch, resume.');
X('proc','Which of these can lead to a context switch?',['The running process asks for I/O','A timer interrupt','A higher-priority process becomes ready','The process adds two registers together'],[0,1,2],'Ordinary instructions run straight on the CPU without the OS.');
M('proc','A process calls read(). The data is already in memory and the same process carries on. What took place?',['A system call, but no context switch','A context switch, but no system call','Both','Neither'],0,'The CPU went from user to kernel mode and back for the same process. A context switch means a different process runs.');
P('proc','Match each term to its meaning.',[['User mode','Restricted: no privileged instructions'],['Kernel mode','Full control of the hardware'],['System call','A program asking the OS for a service'],['Timer interrupt','Hardware handing control back to the OS at intervals']],'Together these let programs run at full speed while the OS stays in charge.');
M('proc','Why do ordinary applications not run in kernel mode?',['A bug or an attack in one could damage the whole system','Kernel mode is slower','Kernel mode cannot use the screen','Applications are too large for it'],0,'User mode limits the damage: no direct device control, no touching other processes\' memory.');
M('proc','In Linux, what does fork() do?',['Creates a child process that is a copy of the caller','Replaces the current program with another','Waits for a child to finish','Ends the current process'],0,'fork copies, exec replaces, wait collects, exit ends.');
P('proc','Match each Linux command to its job.',[['ps','List processes'],['kill','Send a signal to a process'],['top','Live view of processes and CPU use'],['jobs','List this shell\'s background jobs']],'A command followed by & starts in the background.');

// Week 12: scheduling
P('sched','Match each measure to its formula.',[['Turnaround time','completion − arrival'],['Response time','first run − arrival']],'Turnaround is the whole journey; response is the wait until the first turn on the CPU.');
M('sched','A process arrives at 4, first runs at 9 and finishes at 21. What is its response time?',['5','17','12','9'],0,'First run − arrival = 9 − 4 = 5. (Turnaround would be 21 − 4 = 17.)');
P('sched','Match each policy to its rule.',[['FCFS (FIFO)','Run in order of arrival'],['STCF','Run whichever has least time remaining'],['Round Robin','Give each a fixed quantum in turn'],['MLFQ','Adjust priority from how each behaves']],'FCFS is simple, STCF is best for turnaround, Round Robin for response, MLFQ aims for both.');
M('sched','What is the convoy effect?',['Short jobs are stuck behind a long one that arrived first','Long jobs never run because short ones keep arriving','The CPU spends its time switching','All jobs finish at the same moment'],0,'It is the weakness of FCFS. The second option is starvation, the weakness of STCF.');
M('sched','A long job is half done when a much shorter one arrives. Which policy lets the short one run at once?',['STCF','FCFS','SJF without pre-emption','None of them'],0,'STCF is pre-emptive: it compares remaining times whenever a job arrives.');
M('sched','What is the main practical problem with STCF?',['The OS usually does not know how long a job will need','It cannot run more than two jobs','It needs several CPU cores','It ignores arrival times'],0,'It relies on burst lengths known in advance. It can also starve long jobs.');
M('sched','Short jobs keep arriving on an STCF system. What can happen to a long job?',['Starvation','Deadlock','A page fault','A race condition'],0,'There is always something shorter to run first, so it may never get its turn.');
M('sched','Round Robin with a very small quantum gives…',['quick response, but more time lost to switching','slow response and few switches','the same result as FCFS','the best possible turnaround'],0,'Each switch costs time, and a tiny quantum means many of them.');
M('sched','As the Round Robin quantum gets longer than any job, the policy behaves like…',['FCFS','STCF','MLFQ','a random order'],0,'Every job finishes inside its first turn, so they run in order of arrival.');
M('sched','Three equal jobs arrive together. Compared with running each to completion, Round Robin gives…',['better average response, worse average turnaround','worse average response, better average turnaround','better in both','worse in both'],0,'Everyone starts early, and everyone finishes late.');
M('sched','What makes a scheduler pre-emptive?',['It can take the CPU from a running process','It runs jobs in order of arrival','It never lets a process wait','It knows every job\'s length'],0,'A timer interrupt gives the OS control, so it does not depend on processes giving up the CPU.');
M('sched','A timer interrupt fires. Is there always a context switch?',['No: the OS may choose to resume the same process','Yes, always','Only in user mode','Only if the process has finished'],0,'The interrupt gives the OS control. It is a context switch only if a different process is chosen.');
M('sched','Where does MLFQ place a job that has just arrived?',['In the highest-priority queue','In the lowest-priority queue','In the queue with fewest jobs','In a queue chosen by its length'],0,'It assumes the job may be short, then moves it down if it turns out not to be.');
M('sched','Under MLFQ, a job uses up its whole allotment at its level. What happens?',['It moves down one level','It moves up one level','It is terminated','It stays where it is'],0,'Using the full allotment marks it as CPU-heavy.');
M('sched','Why does MLFQ move every job to the top queue from time to time?',['So long jobs at the bottom are not starved','To save memory','To make every job the same length','To reduce the number of queues'],0,'This is the priority boost. It also gives a job that has become interactive a fresh start.');
M('sched','Which process will tend to stay at high priority under MLFQ?',['A text editor that mostly waits for keys','A video encoder','A program calculating primes for an hour','They all sink at the same rate'],0,'It gives up the CPU long before its allotment is used.');
M('sched','Two jobs share the same MLFQ level. How are they run?',['Round Robin','FCFS to completion','Shortest first','The older one only'],0,'Higher levels go first; within a level they take turns.');
X('sched','Which statements about scheduling are true?',['No single policy is best for every workload','STCF gives good average turnaround when lengths are known','FCFS can leave short jobs waiting a long time','Round Robin always has the lowest turnaround'],[0,1,2],'Round Robin is good for response and usually poor for turnaround.');

// Week 13: memory
M('mem','Two processes both use virtual address 4096 and do not disturb each other. Why?',['Each has its own page table, mapping that address to a different frame','One of them is always asleep','The CPU adds the process ID to the data','Address 4096 is reserved for sharing'],0,'A virtual address only means something together with the process\'s own mappings.');
M('mem','Which hardware turns virtual addresses into physical ones?',['The memory management unit (MMU)','The disk controller','The network card','The program counter'],0,'It does so on every memory access, using the page table and the TLB.');
P('mem','Match each term to its meaning.',[['Page','A fixed-size piece of virtual memory'],['Frame','A fixed-size piece of physical memory'],['Page table','Maps page numbers to frame numbers'],['TLB','A small fast cache of recent translations']],'A page and a frame are always the same size.');
M('mem','Which part of the address is unchanged by translation?',['The offset','The page number','Both parts','Neither part'],0,'The page number is swapped for a frame number. The position inside the page stays the same.');
M('mem','A program asks for 60 KB. There is 100 KB free, but in pieces of at most 25 KB. This is…',['external fragmentation','internal fragmentation','a page fault','thrashing'],0,'Enough in total, but scattered. Internal fragmentation is waste inside a block already given out.');
M('mem','A process needs 10 KB and gets three 4 KB pages. What is the 2 KB left over called?',['Internal fragmentation','External fragmentation','The heap','A free frame'],0,'It belongs to the process but is unused.');
M('mem','Why does paging avoid external fragmentation?',['Any free frame will do for any page','Pages can be any size','Processes never free memory','The TLB joins the holes together'],0,'All the pieces are one size, so no hole is too small or in the wrong place.');
M('mem','What does compaction do?',['Moves allocated memory together so the free space is in one piece','Compresses files on disk','Makes pages smaller','Empties the TLB'],0,'It cures external fragmentation, at the cost of copying memory.');
P('mem','Match each page-table entry bit to what it says.',[['Present','The page is in RAM now'],['Valid','The process may use this page at all'],['Dirty','The page has been changed since it was loaded'],['Protection','Whether it may be read, written or executed']],'Not present gives a page fault. Not valid gives a segmentation fault.');
M('mem','A process touches a page that belongs to it but is on disk, not in RAM. What happens?',['A page fault: the OS loads the page, then the instruction runs again','A segmentation fault: the process is killed','The CPU uses the offset as the address','Nothing: the read returns 0'],0,'A page fault is normal and handled. A segmentation fault is an illegal access.');
M('mem','What happens on a TLB miss?',['The translation is looked up in the page table and added to the TLB','The process is ended','The page is always loaded from disk','The virtual address is used as it is'],0,'A TLB miss is only a slower lookup. The page may well be in RAM.');
M('mem','Why does the TLB make programs faster?',['It avoids an extra memory access to read the page table','It makes RAM larger','It keeps files in memory','It removes the need for page tables'],0,'Without it, every access would need a page-table lookup first.');
M('mem','Pages are 64 bytes. How many bits is the offset?',['6','64','8','5'],0,'2⁶ = 64, so 6 bits can name every byte in the page.');
M('mem','Making pages larger, with the same address space, gives…',['fewer page-table entries, more internal fragmentation','more page-table entries, less internal fragmentation','fewer of both','more of both'],0,'Fewer pages to list, but more unused space at the end of the last one.');
X('mem','Which of these does memory virtualisation give a process?',['An address space that looks private','Protection from other processes','Contiguous-looking memory','A guarantee that all its pages are in RAM'],[0,1,2],'Pages can be on disk until they are needed.');
M('mem','A page that has been changed is about to be removed from RAM. What must the OS do first?',['Write it back to disk','Clear its offset','Copy it into the TLB','Nothing'],0,'The dirty bit is set, so the copy on disk is out of date.');

// Week 14: files
M('fs','Which of these is NOT stored in a file\'s inode?',['The filename','The size','The owner and permissions','Pointers to its data blocks'],0,'Names live in directories, which map each name to an inode number.');
M('fs','What does a directory contain?',['Pairs of filename and inode number','The contents of its files','The page table of each file','Only the sizes of its files'],0,'So two names can lead to the same inode.');
P('fs','Match each part of a file system to what it holds.',[['Data block','The contents of a file'],['Inode','Metadata and pointers to blocks'],['Directory','Names mapped to inode numbers'],['Journal','A log of changes about to be made']],'To open a file: directory → inode → data blocks.');
M('fs','Which of these is an absolute path?',['/home/ana/notes.txt','notes.txt','../notes.txt','docs/notes.txt'],0,'An absolute path starts at the root, /. The others start from the current directory.');
M('fs','You are in the directory shown and type the command. Where are you now?',['/home/ana/pics','/home/ana/work/pics','/home/pics','/pics'],0,'.. goes up to /home/ana, then down into pics.',S('$ pwd\n/home/ana/work\n$ cd ../pics'));
M('fs','What does open() return?',['A file descriptor','The contents of the file','The inode itself','The number of blocks'],0,'A small integer the process then passes to read(), write() and close().');
P('fs','Match each call to what it does.',[['open()','Returns a file descriptor'],['read()','Copies bytes from the current offset'],['write()','Puts bytes at the current offset'],['close()','Frees the descriptor']],'The open file remembers its offset, so a second read carries on from the first.');
M('fs','A process reads 100 bytes from a file it has just opened, then reads 50 more. Which bytes does the second read return?',['100 to 149','0 to 49','50 to 99','150 to 199'],0,'The offset moved on by 100 after the first read (counting from byte 0).');
M('fs','Why does a write sometimes reach the disk later than the program expects?',['The OS holds it in a buffer first','The disk refuses small writes','The file is always locked','The inode has to be renamed'],0,'Buffering makes writes fast, but data not yet written can be lost in a power cut.');
M('fs','What is journaling for?',['Keeping the file system consistent after a crash','Making files smaller','Recording who opened each file','Speeding up the TLB'],0,'The intended change is logged before it is made.');
P('fs','Put the journaling steps in order.',[['1st','Write the change to the journal'],['2nd','Write the commit record'],['3rd','Apply the change to its real place']],'Log, commit, checkpoint.');
M('fs','The machine crashes after the journal commit but before the change is applied. On restart the OS…',['replays the change from the journal','discards the change','deletes the file','asks the user'],0,'Committed means the log entry is complete, so it is safe to replay.');
M('fs','The machine crashes before the commit record is written. On restart the OS…',['ignores the incomplete entry','replays it anyway','reformats the disk','applies half of it'],0,'The real file system was not touched yet, so it is still consistent.');
M('fs','What does a device driver do?',['Lets the OS control one kind of hardware','Schedules processes','Translates addresses','Stores permissions'],0,'The OS talks to the driver, and the driver knows the details of the device.');
M('fs','What does DMA save the CPU from doing?',['Copying the data between device and memory itself','Starting the transfer','Handling the interrupt at the end','Running other processes'],0,'The CPU sets it up, does other work, and an interrupt says it has finished.');
M('fs','How does a device tell the CPU that its transfer is complete?',['With an interrupt','By changing the page size','By ending the process','It does not: the CPU must guess'],0,'So the CPU does not have to keep checking (polling).');

// Week 15 and Lab 3: concurrency
M('conc','What is the difference between concurrency and parallelism?',['Concurrent tasks overlap in time; parallel ones run at the same instant','They are the same thing','Parallel tasks need only one core','Concurrent tasks need several cores'],0,'One core can be concurrent by switching. Parallelism needs more than one.');
X('conc','Which of these do threads of the same process share?',['Code','Global data and heap','Open files','The stack'],[0,1,2],'Each thread has its own stack, registers and program counter.');
X('conc','Which of these does each thread have for itself?',['Stack','Registers','Program counter','Heap'],[0,1,2],'The heap belongs to the process, so every thread can reach it. That is where races come from.');
M('conc','Why can count = count + 1 go wrong when two threads run it?',['It is really three steps: read, add, write, and they can interleave','Addition is not exact','count is copied for each thread','Python does not allow it'],0,'Both can read the old value, and one update is lost.');
M('conc','What is a race condition?',['The result depends on the order the threads happen to run in','Two threads finish at the same time','A thread runs too fast','Two threads each wait for the other'],0,'The last option is deadlock.');
M('conc','What is a critical section?',['Code that uses shared data and must be run by one thread at a time','The first lines of a program','Code that runs in kernel mode','The part of a program that crashes'],0,'Keep it short: other threads wait while one is inside.');
M('conc','Main starts two threads that update a shared total, then calls join() on both. There is no lock. Is the total safe?',['No: join() waits for them to finish but does not stop them interleaving','Yes: join() makes them take turns','Yes: joined threads share a stack','No: join() ends them early'],0,'join is about when they finish. A lock is about who may enter.');
P('conc','Match each tool to what it does.',[['Lock','Lets one thread into a section at a time'],['join()','Waits for a thread to finish'],['Semaphore','Counts how many may proceed'],['start()','Begins running a thread']],'A lock is like a semaphore with one place.');
M('conc','Two threads must both be kept out of each other\'s way when changing a shared list. What do they need?',['The same lock, taken by both','A lock each','One lock, taken by only one of them','A join() inside each thread'],0,'Two different locks exclude nobody, and a thread that skips the lock is not held back by it.');
M('conc','A booking function checks for a free seat outside the lock and takes the seat inside it. What can go wrong?',['Two threads both see the last seat, and both take it','Nothing: the change is locked','The lock is never released','A deadlock every time'],0,'The check and the change must be one critical section, or the answer to the check can be out of date.',S('if seats_left > 0:\n    with lock:\n        seats_left = seats_left - 1'));
P('conc','Match each deadlock condition to its meaning.',[['Mutual exclusion','Only one thread can hold the resource'],['Hold and wait','Keeping one while asking for another'],['No pre-emption','It cannot be taken away by force'],['Circular wait','Each waits for the next, in a ring']],'All four must hold. Break any one and there is no deadlock.');
M('conc','Every thread in a program takes lock A before lock B. Which deadlock condition does that rule out?',['Circular wait','Mutual exclusion','No pre-emption','None of them'],0,'With one agreed order, no ring of waiting threads can form.');
M('conc','Thread 1 holds A and wants B. Thread 2 holds B and wants A. This is…',['deadlock','livelock','starvation','a lost update'],0,'Neither can move, and neither will let go.');
P('conc','Match each problem to its description.',[['Deadlock','Threads wait for each other for ever'],['Livelock','Threads keep reacting but get nowhere'],['Starvation','One thread never gets its turn'],['Lost update','One write overwrites another']],'In a livelock threads are busy; in a deadlock they are stopped.');
M('conc','What does "with lock:" do that calling acquire() alone does not?',['Releases the lock when the block ends, even after an error or a return','Makes the lock faster','Lets two threads in','Starts a new thread'],0,'A forgotten release leaves every other thread waiting.');
M('conc','In producer and consumer, when does the producer have to wait?',['When the buffer is full','When the buffer is empty','When the consumer is waiting','Never'],0,'The consumer waits when it is empty. A lock protects the buffer itself.');
M('conc','A program gives the right answer 999 times in a row. Is it free of race conditions?',['Not necessarily: the bad interleaving may just be rare','Yes','Yes, if it has two threads','Only if it uses join()'],0,'Correct means correct for every order the scheduler could choose.');

// Lab 1: shell
P('shell','Match each word to its meaning.',[['Kernel','Core of the OS, manages the hardware'],['Shell','Program that interprets commands'],['Terminal','Window the shell runs in']],'You type in a terminal, the shell reads it, the kernel does the work.');
P('shell','Match each command to its job.',[['pwd','Show the current directory'],['ls','List files'],['mkdir','Make a directory'],['touch','Make an empty file'],['mv','Move or rename']],'cp copies, rm removes, cat prints a file.');
P('shell','Match each command to its job.',[['grep','Find lines that match a pattern'],['wc','Count lines, words and bytes'],['cat','Print a file'],['chmod','Change permissions']],'Join them with a pipe: grep error log.txt | wc -l counts the matching lines.');
M('shell','What does > do in ls > list.txt?',['Sends the output into the file, replacing what was there','Adds the output to the end of the file','Reads the file into ls','Compares the two'],0,'>> would add to the end.');
M('shell','What is the first line #!/bin/bash for?',['It says which program should run the script','It is an ordinary comment with no effect','It makes the file executable','It prints the path'],0,'It is called the shebang. Making the file executable is chmod +x.');
M('shell','You write backup.sh and ./backup.sh says "Permission denied". What is missing?',['chmod +x backup.sh','mkdir backup.sh','A # at the start','sudo rm backup.sh'],0,'A new file does not have execute permission.');
M('shell','Which line sets a variable correctly in Bash?',['city="Leicester"','city = "Leicester"','$city="Leicester"','set city to Leicester'],0,'No spaces around =, and no $ when assigning. Use $city to read it.');
P('shell','Match each special parameter to its value.',[['$0','Name of the script'],['$1','First argument'],['$#','Number of arguments'],['$?','Exit status of the last command']],'"$@" is all the arguments.');
M('shell','What does an exit status of 0 mean?',['Success','Failure','No output','The script is still running'],0,'Anything else means an error or some other result.');
M('shell','In a test, what does -lt mean?',['Less than','Less than or equal to','List total','Last'],0,'-eq equal, -ne not equal, -lt less than, -gt greater than, -le and -ge with "or equal".');
F('shell','Complete the script so that it stops with an error when it gets fewer than two arguments.','if [ $# ___ 2 ]; then\n  echo "Give two arguments"\n  ___ 1\nfi',[['-lt'],['exit']],'$# is the number of arguments. A non-zero exit status signals failure.');
F('shell','Complete the loop.','for i in {1..3}\n___\n  echo "Round $i"\n___',[['do'],['done']],'for … do … done. An if ends with fi.');
F('shell','Complete the script: ask for a name, then use it.','echo "Name?"\n___ name\necho "Hello, ___"',[['read'],['$name','${name}']],'read stores a line of input in a variable; $ gets it back.');
F('conc','Complete the code so that only one thread at a time can take a seat.','def book(self):\n    ___ self.lock:\n        if self.left == 0:\n            return ___\n        self.left -= 1\n        return True',[['with'],['false','none']],'with takes the lock and always releases it. The check and the change are both inside.');
F('conc','Complete the main program: begin each thread, then wait for all of them.','for t in threads:\n    t.___()\nfor t in threads:\n    t.___()',[['start'],['join']],'Start them all first. Joining inside the first loop would run them one after another.');

// Lab 2: processes in Python
P('proc','Match each Python call to what it does.',[['os.fork()','Creates a child process'],['os.getpid()','Gives this process\'s own ID'],['os.getppid()','Gives the parent\'s ID'],['os.execv()','Replaces the running program'],['os.wait()','Pauses until a child finishes']],'os.kill sends a signal. These need Linux or another Unix: native Windows has no fork.');
M('proc','After pid = os.fork(), what does pid hold?',['The child\'s PID in the parent, and 0 in the child','0 in the parent, and the child\'s PID in the child','The same number in both','The parent\'s PID in both'],0,'That is how the two copies know which one they are.');
M('proc','In the child, pid is 0 after fork(). Does that mean its process ID is 0?',['No: 0 only says "you are the child"; os.getpid() gives its real ID','Yes','Yes, until the parent calls wait()','No: it means that the fork failed'],0,'0 is just the return value of fork in the child.');
M('proc','How many lines does this print?',['3','2','4','1'],0,'"start" is printed before there are two processes. Both of them carry on after the fork, so "after" is printed twice.',S('import os\nprint("start")\nos.fork()\nprint("after")'));
M('proc','What happens to the line after a successful os.execv()?',['It never runs: the program it was in has been replaced','It runs once the new program ends','It runs in the parent','It runs twice'],0,'exec does not come back unless it fails.');
M('proc','A process calls exec() successfully. What happens to its PID?',['It stays the same','It becomes 0','It becomes its parent\'s PID','A new one is given'],0,'No new process is made. The same process now runs a different program.');
M('proc','A parent sends SIGTERM to its child and the child ends. The parent has not called waitpid() yet. What does ps show for the child?',['State Z, a zombie','State R, running','Nothing at all','A new PID'],0,'It stays in the table until its parent collects its exit status.');
M('proc','A parent and child both print in a loop. Why can the output come out in a different order each time?',['The scheduler decides which one runs next','fork() shuffles the output','The child always waits for the parent','They share the same variables'],0,'Never rely on an order unless you force one, for example with wait().');
M('proc','The child changes a variable after fork(). What does the parent see?',['Its own value, unchanged','The new value','0','An error'],0,'They are separate processes with separate memory. Threads would share it.');
P('proc','Match each kind of context switch to its cause.',[['Voluntary','The process gives up the CPU, for example to wait for a file'],['Involuntary','The scheduler takes the CPU away']],'Involuntary switches are pre-emption.');
M('proc','Which program would you expect to be CPU-bound?',['One adding up millions of squares','One searching thousands of files for a word','One waiting for a name to be typed','One downloading a page'],0,'It computes almost all the time. The others spend time waiting for input or output.');
P('proc','Match each part of a timing report to its meaning.',[['User time','CPU time in the program\'s own code'],['System time','CPU time the OS spends on its behalf'],['Elapsed time','Time on the clock from start to finish']],'A program that waits a lot has an elapsed time much longer than user + system.');
P('mem','Match each kind of page fault to its cause.',[['Major','The page has to be read from disk'],['Minor','The page is in RAM, but this process has no mapping to it yet']],'A major fault is far slower, because it waits for the disk.');
F('proc','Complete the code so that each process prints the right line.','pid = os.___()\nif pid == ___:\n    print("child")\nelse:\n    print("parent")',[['fork'],['0']],'fork returns 0 in the child and the child\'s PID in the parent.');
F('proc','Complete the code so that the parent prints last.','if pid == 0:\n    print("child working")\n    os._exit(0)\nelse:\n    os.___()\n    print("parent last")',[['wait']],'wait pauses the parent until the child has finished.');
F('proc','Complete the line that asks the child to terminate.','os.___(pid, signal.___)',[['kill'],['sigterm']],'Despite its name, kill just sends a signal. SIGTERM asks a process to end.');

// Lab 3: the order of start and join
M('conc','Two threads each add to a shared total. Can they overlap in this program?',['Yes: both are started before either is waited for','No: join() makes them take turns','No: t2 starts only when t1 has finished','Only on a machine with one core'],0,'The main thread waits at the joins. t1 and t2 still run together, so shared data needs a lock.',S('t1.start()\nt2.start()\nt1.join()\nt2.join()'));
M('conc','Two threads each add to a shared total. Can they overlap in this program?',['No: t2 starts only when t1 has finished','Yes: both are started before either is waited for','Yes: join() starts them together','Only if there is a lock'],0,'It is safe, but nothing runs concurrently any more.',S('t1.start()\nt1.join()\nt2.start()\nt2.join()'));
M('conc','Two threads each add 1 to a shared counter 1,000 times. The main thread starts both and prints the counter at once. Why might it print 312?',['It did not wait for the threads to finish','The lock is missing, so every update is lost','start() runs each thread only once','The threads each have their own counter'],0,'start() returns straight away. Use join() before reading the result, and a lock to make the result right.');
M('conc','A thread sells a seat under a lock and then sleeps for a second before the next sale. Where should the sleep go?',['Outside the lock','Inside the lock','Inside the lock, before the check','It makes no difference'],0,'Sleeping while holding the lock makes every other thread wait for nothing.');
M('conc','Why can adding a lock make a program slower?',['Threads have to wait while another holds it','It turns threads into processes','It uses up the heap','It lowers the clock speed'],0,'So keep the critical section as short as possible, but no shorter.');
M('conc','In Python, what does threading.Thread(target=work, args=(5,)) do?',['Creates a thread object that will call work(5) when started','Calls work(5) immediately','Creates five threads','Starts a thread and waits for it'],0,'Nothing runs until start(). The comma in (5,) makes it a tuple.');

// Lab 1: the rest of the commands
P('shell','Match each command to what it shows.',[['head','The first lines of a file'],['tail','The last lines of a file'],['less','A file one screen at a time'],['cat','The whole file at once']],'less is best for a very large file. Press q to leave it.');
P('shell','Match each command to what it shows.',[['ps','Your own processes'],['top','A live list, with CPU and memory use'],['pstree','Which process is the parent of which'],['nproc','The number of CPU cores']],'ps -f adds detail, including the parent\'s PID.');
M('shell','cp photos backup fails because photos is a directory. What is missing?',['-r','-l','+x','>'],0,'-r is recursive: copy the directory and everything in it.');
M('shell','What does here=$(pwd) do?',['Runs pwd and stores its output in here','Stores the text "pwd" in here','Moves to the directory in here','Prints the current directory'],0,'$( ) is command substitution. $(( )) with two brackets is arithmetic.');
P('shell','Match each environment variable to its value.',[['$HOME','Your home directory'],['$USER','Your username'],['$SHELL','Your login shell'],['$PATH','Where the shell looks for commands']],'You do not set these yourself: they are there when you log in.');
M('shell','Which files does mv *.log old/ move?',['Every file here whose name ends in .log','One file, called *.log','Every file containing the word log','Every file in old'],0,'* matches any characters.');
F('shell','Complete the script, which sorts files into a directory for each type.','for kind in jpg png\n___\n  mkdir -p "$kind"\n  ___ *."$kind" "$kind"/\ndone',[['do'],['mv']],'mkdir -p does not complain if the directory is already there.');

// Short scenarios: name what is happening, or say what the OS does about it
M('proc','The OS stores one process\'s registers, loads the registers of another, and the second one carries on. What is this called?',['A context switch','A timer interrupt','A system call','A process termination'],0,'A timer interrupt is often what sets it off. The save and restore is the context switch.');
M('proc','A program has been running for its full time slice. What lets the OS get the CPU back?',['A timer interrupt','A context switch','A page fault','The program calling wait()'],0,'The interrupt hands control to the OS. The OS then decides whether to do a context switch.');
M('proc','A laptop has one CPU core. A download, a game and a chat app all seem to run at once. How?',['The OS switches the core between them very quickly','The core runs all three at the same instant','Each has its own share of RAM, so no switching is needed','Each app runs until it finishes, then the next one starts'],0,'This is time-sharing. One core only ever runs one process at any instant.');
M('proc','A photo app in user mode wants to save a picture to disk. What happens?',['It makes a system call, the kernel does the write, then the app carries on','It changes itself to kernel mode and writes to the disk directly','The write happens in user mode, with no kernel involved','It starts a second process, which does not need the kernel'],0,'Only the kernel touches the hardware. A system call is the controlled way to ask it.');
X('proc','A paused process is about to run again. Which TWO things does the OS need?',['Its saved registers','Its saved program counter','A new PCB for it','A copy of its memory on disk'],[0,1],'Both were saved in its existing PCB. Its memory can stay in RAM.');
M('proc','One app crashes by writing to a random address, but every other app is fine. What protected them?',['Memory isolation: each process can only reach its own memory','The scheduler, which paused them in time','The file system journal','Each app having enough RAM'],0,'The bad access is refused and only the faulty process is stopped.');
M('sched','A 40-second backup starts just before three 1-second commands, on a FIFO scheduler. What would help the commands most?',['Round Robin with a short time slice','FIFO with a longer time slice','Any scheduler without pre-emption','Running the backup at the front of the queue again'],0,'They each get a turn quickly instead of waiting for the whole backup.');
M('mem','A program goes round a loop, using the same three pages each time. What does the TLB hold that makes this fast?',['The page-to-frame translations for those pages','The values stored in those pages','The program\'s source code','A list of files used recently'],0,'The TLB caches translations, not data. That is the CPU cache\'s job.');
X('mem','A process needs 5 pages, and the only free frames are 2, 9, 14, 30 and 31. Which TWO statements are true?',['The pages can go in those frames, even though they are apart','The page table records which frame each page is in','The frames must be moved together first','The process cannot be loaded'],[0,1],'Any free frame will do for any page. That is the point of paging.');
M('fs','A program needs to add a line to a log file and then finish with it. Which order is right?',['open, write, close','open, read, close','write, open, close','open, close, write'],0,'open gives the file descriptor that write and close need.');
M('fs','A file shows rw-r--r--. Who can change it?',['Only the owner','The owner and the group','Everyone','Nobody'],0,'Three groups of three: owner rw-, group r--, others r--. Only the owner has w.');
M('fs','What are directories for?',['Arranging files and other directories in a tree','Storing the contents of files','Deciding which program gets the CPU','Giving each file more space'],0,'A directory holds names and inode numbers, not the contents.');
M('conc','Two threads each run: read the balance, subtract 5, write it back. What should the lock cover?',['All three steps','Only the write','The read and the write, but not the subtraction','Only the subtraction and the write'],0,'If anything is left out, another thread can get in between the read and the write, and an update is lost.');
M('conc','Two people meet in a corridor. Each steps aside the same way, again and again, and neither gets past. In threads, this is…',['livelock','deadlock','a race condition','starvation'],0,'They are still active, but get nowhere. In a deadlock they would be standing still.');
X('conc','A shop has 1 item left and two threads both sell it. Which TWO statements are true?',['It is a race condition','Checking and selling under one lock would prevent it','It is a deadlock','Calling join() on both threads would prevent it'],[0,1],'Both saw "1 left" before either changed it. join() only waits for them to finish.');

// Lecture 3: memory
M('mem','CPU virtualisation shares the processor over time. What does memory virtualisation share?',['Physical RAM, by space: each process gets its own places in it','RAM, by time: one process uses all of it, then the next','The disk, by time','The registers, by space'],0,'CPU: who runs next? Memory: where is each process\'s data?');
P('mem','Match each kind of locality to its example.',[['Temporal','Using the same variable again and again'],['Spatial','Going through a list from start to end']],'Both keep a program on the same few pages, so the TLB keeps hitting.');
M('mem','A page table lists page 5 with Present = 0. Page 6 is not listed at all. A process reads from each. What happens?',['Page 5: page fault. Page 6: invalid access','Page 5: invalid access. Page 6: page fault','Both are page faults','Both are invalid accesses'],0,'Present = 0 means mapped, but not in RAM now: the OS can load it. Not listed means unmapped, so there is nothing to load.');
M('mem','A page is in RAM and marked read only. The process tries to write to it. What happens?',['A protection fault: the write is not permitted','A page fault: the OS loads the page','A TLB miss, and then the write goes ahead','The page is copied to disk first'],0,'The page is present, so this is not a page fault. The permission is the problem.');
P('mem','Match each page-table field to the question it answers.',[['Present','Is the page in RAM now?'],['Protection','Is reading or writing allowed?'],['Reference','Has it been accessed recently?'],['Dirty','Has it been changed?']],'The frame number says where the page is.');
P('mem','Put the handling of a page fault in order.',[['1st','Find a free frame, or evict a page'],['2nd','Bring the page into that frame'],['3rd','Update the page table'],['4th','Run the instruction again']],'A page fault does not mean the program has crashed.');
M('mem','What does swapping out do?',['Moves pages from RAM to storage, to free frames','Deletes pages that are not needed','Exchanges the pages of two processes','Moves pages from the TLB to RAM'],0,'The contents are kept and can be swapped back in. Storage is much slower, so doing it a lot slows everything down.');
M('mem','Free memory is in gaps of 30, 12 and 6 KB. A process needs one continuous 40 KB block. What would help?',['Compaction: it joins the gaps into 48 KB','Nothing: there is not enough free memory','A larger TLB','Setting the dirty bit'],0,'30 + 12 + 6 = 48 KB is enough in total. The cost is the time taken to move the data. Paging avoids the problem altogether.');
M('mem','Does virtual memory add more physical RAM?',['No: it keeps the pages in use in RAM and the rest on storage','Yes: it doubles it','Yes: it turns the disk into RAM','No: it only makes RAM faster'],0,'Programs bigger than RAM can run, as long as the pages they are using fit.');
P('mem','Match each language to how a program gets and gives back memory.',[['C','malloc() and free()'],['C++','new and delete'],['Python','Automatic']],'Memory requested while running comes from the heap.');

// Lecture 4: files
M('fs','Why does a saved file survive a restart, when unsaved work does not?',['Storage is non-volatile, and RAM is volatile','RAM is non-volatile, and storage is volatile','The file is copied into the kernel','The TLB keeps a copy'],0,'Volatile: lost when the power goes.');
M('fs','Why is an SSD usually faster than an HDD?',['It has no moving parts','It is volatile','It spins faster','It has no blocks'],0,'An HDD has to move a head over spinning disks. Both keep their data without power.');
P('fs','Match each file descriptor to what it refers to by default.',[['0','Standard input'],['1','Standard output'],['2','Standard error']],'So the first file a program opens usually gets 3.');
M('fs','What does open() return if the file cannot be opened?',['-1','0','3','An empty file'],0,'For example, it was not found or permission was denied. 0 is a real descriptor: standard input.');
X('fs','Which of these happen when open() succeeds?',['The path is followed to find the inode','Permissions are checked','A file descriptor is returned','The whole file is read into RAM'],[0,1,2],'Contents are only read when read() is called.');
M('fs','A program calls write() and then close(). The power fails a second later. Is the data safe?',['Not necessarily: it may still have been in the OS cache in RAM','Yes: close() always writes to the disk','Yes: write() always writes to the disk','No: close() deletes what was not saved'],0,'Call fsync() before close() to push it to storage.');
P('fs','Match each call to what it promises.',[['write()','Bytes have been handed to the OS'],['fsync()','Data has been pushed to storage'],['close()','The descriptor is free to use again']],'The safe order is write, fsync, close.');
P('fs','Match each part of an ext2 block group to its job.',[['Block bitmap','Shows which data blocks are free'],['Inode bitmap','Shows which inodes are free'],['Inode table','Holds the inodes'],['Data blocks','Hold file contents and directory entries']],'In a bitmap, 1 = used and 0 = free. Keeping related things in one group means fewer disk seeks.');
P('fs','A classic ext2 inode has 15 pointers. Match each kind to how many there are.',[['Direct','12 of them'],['Single, double and triple indirect','1 of each']],'12 + 1 + 1 + 1 = 15.');
M('fs','What does a single indirect pointer point to?',['A block full of pointers to data blocks','A data block','Another inode','The directory'],0,'It lets a small inode describe a large file. A direct pointer goes straight to a data block.');
M('fs','Put the steps for finding a file\'s contents in order.',['Filename, inode, data blocks','Inode, filename, data blocks','Data blocks, inode, filename','Filename, data blocks, inode'],0,'The directory turns the name into an inode number. The inode says where the blocks are.');
P('fs','Match each command to what it shows.',[['ls -l','Permissions, owner, size and date'],['ls -i','The inode number'],['stat','Everything: size, blocks, inode, links, times']],'Add h, as in ls -lh, for sizes that are easy to read.');
M('fs','Two filenames have the same inode number, in the same file system. What are they?',['Hard links to one file','Two copies of a file','A file and its journal','A file and its directory'],0,'One set of contents with two names.');
P('fs','Match each file-sharing protocol to where it is mostly used.',[['NFS','Linux and Unix'],['SMB','Windows and others']],'These reach files on another computer. ext4, NTFS and APFS organise files on a drive.');
P('fs','Match each file system to its usual home.',[['ext4','Linux'],['NTFS','Windows'],['APFS','macOS'],['exFAT','USB sticks and SD cards']],'All four organise files on local storage.');
M('fs','You rename song.mp3 to song.txt. What happens to its contents?',['Nothing: only the name has changed','They are converted to text','They are deleted','They are compressed'],0,'The name is in the directory. The bytes in the data blocks are the same.');
P('fs','Put a disk read using DMA in order.',[['1st','The CPU sets up the request'],['2nd','The controller copies the data into RAM'],['3rd','An interrupt tells the CPU it is done']],'The CPU can do other work during the 2nd step.');
M('fs','What does journaling protect?',['The consistency of the file system','The latest contents of every file','Files from being read by others','RAM from power cuts'],0,'After a crash the structures agree with each other, but your last edit may still be lost.');
M('fs','You are in /home/kim/uni. Which relative path leads to /home/kim/cv.pdf?',['../cv.pdf','./cv.pdf','/cv.pdf','uni/cv.pdf'],0,'.. is the parent directory, one level up. A single . is where you are now.');

// Lecture 5: concurrency
P('conc','Process or thread? Match each to its description.',[['Process','Own address space, better isolated, slower to create'],['Thread','Shares memory with others, quick to create, less isolated']],'Threads talk through shared memory. Processes need inter-process communication, such as a pipe.');
M('conc','One thread crashes badly. What else can be affected?',['The whole process it belongs to','Every process on the computer','Only that thread, always','Nothing, because threads are isolated'],0,'Threads share one address space. Separate processes are protected from each other.');
X('conc','x is 10. Two threads each run x = x + 2 once, with no lock. Which final values are possible?',['12','14','10','16'],[0,1],'14 if they take turns. 12 if both read 10 before either writes: one update is lost.');
M('conc','Why must checking a lock and setting it be one atomic step?',['Otherwise two threads could both see it free, and both enter','Otherwise the lock would use too much memory','So that the lock can be printed','So that threads can hold it at the same time'],0,'Hardware gives an instruction for this, such as test-and-set.');
M('conc','test_and_set(lock) returns 1. What does the thread know?',['The lock was already held, so it must wait','It now has the lock','The lock is broken','No thread has ever used the lock'],0,'It returns the old value. 0 means it was free, and is now yours.');
M('conc','What is spin waiting?',['Trying the lock over and over, without going to sleep','Sleeping until the lock is free','Swapping between two locks','Waiting for a thread to finish'],0,'Good for very short waits, because it avoids sleeping and waking. Bad for long ones, because it burns CPU time.');
P('conc','Match each quality of a good lock to its meaning.',[['Correctness','Only one thread gets in at a time'],['Efficiency','It costs little CPU time'],['Fairness','Every waiting thread gets in eventually']],'Without fairness, a thread can starve.');
P('conc','A buffer has 3 slots and is empty. Match each tool to its starting value or job.',[['Semaphore for free slots','Starts at 3'],['Semaphore for items','Starts at 0'],['Mutex','One thread changes the buffer at a time']],'The producer waits on free slots, and the consumer waits on items.');
P('conc','Put the producer\'s steps in order.',[['1st','Wait for a free slot'],['2nd','Take the mutex and add the item'],['3rd','Release the mutex'],['4th','Signal that an item is ready']],'Taking the mutex before waiting could deadlock: the consumer would never get in to free a slot.');
P('conc','Match each way of dealing with deadlock to what it does.',[['Same lock order for everyone','Prevents circular wait'],['Take all the locks together','Prevents hold and wait'],['Time out, release and retry','Recovers from a wait that has got stuck']],'If all threads time out and retry in step, they can end up in livelock.');
M('conc','Two threads keep timing out, releasing their locks and retrying at the same moment. What would help?',['Waiting a different length of time before each retry','Retrying at once','Adding a third lock','Calling join() on both'],0,'This is livelock. Different delays break the pattern.');
M('conc','Five philosophers sit in a circle with one fork between each pair. All pick up the fork on their left and wait for the right one. What is this?',['Deadlock','Livelock','Starvation','A race condition'],0,'Everyone holds one and waits for another, in a ring. If one philosopher never got a turn while the rest ate, that would be starvation.');

/* ---------- flashcards ---------- */
CARDS.unshift(
 ['proc','Program or process?','Program: passive file on disk. Process: a running instance with its own state.'],
 ['proc','The three core process states','Ready (could run), Running (on the CPU), Waiting (needs an event).'],
 ['proc','Where does a process go when its I/O finishes?','Ready. Never straight to Running.'],
 ['proc','What is in a PCB?','PID, state, program counter, registers, memory information, open files, scheduling information.'],
 ['proc','System call or context switch?','System call: same process, user → kernel mode. Context switch: a different process runs.'],
 ['proc','Zombie process','Finished, but the parent has not read its exit status with wait().'],
 ['mem','Present = 0, or not listed at all?','Present = 0: page fault, the OS loads it. Not listed: invalid access.'],
 ['mem','Temporal or spatial locality?','Temporal: the same place again soon. Spatial: a nearby place soon.'],
 ['mem','Address widths from sizes','log₂ of each size. Virtual page bits = virtual bits − offset bits. Frame bits = physical bits − offset bits.'],
 ['fs','File descriptors 0, 1, 2','Input, output, error. A new file gets the lowest unused number, usually 3.'],
 ['fs','write, fsync, close','write: hand it to the OS. fsync: push it to storage. close: free the descriptor.'],
 ['fs','The 15 pointers in an ext2 inode','12 direct, 1 single indirect, 1 double, 1 triple.'],
 ['fs','What is in an ext2 block group?','Block bitmap, inode bitmap, inode table, data blocks.'],
 ['fs','ls -l, ls -i, stat','Details. Inode number. Everything.'],
 ['conc','Test-and-set','Reads the old value and sets 1 in one step. Old value 0: you have the lock.'],
 ['conc','Spin waiting: good or bad?','Good for very short waits. Wastes CPU on long ones.'],
 ['conc','Three qualities of a good lock','Correct, efficient, fair.'],
 ['proc','Timer interrupt or context switch?','Interrupt: the OS gets the CPU back. Context switch: it saves one process and restores another.'],
 ['proc','Time-sharing','One core, switched between processes so fast that they all seem to run at once.'],
 ['conc','What must the lock cover?','The whole read, change, write. Not just the write.'],
 ['proc','What fork() returns','The child\'s PID in the parent. 0 in the child.'],
 ['proc','fork, exec, wait','fork: make a copy. exec: become another program, same PID. wait: parent pauses until a child ends.'],
 ['proc','Voluntary or involuntary context switch?','Voluntary: the process waits for something. Involuntary: the scheduler pre-empts it.'],
 ['mem','Major or minor page fault?','Major: read the page from disk. Minor: it is in RAM, just not mapped for this process yet.'],
 ['conc','start, start, join, join or start, join, start, join?','The first: threads overlap, so they need a lock. The second: one after the other.'],
 ['conc','sleep() inside or outside the lock?','Outside. Holding a lock while sleeping keeps everyone else waiting.'],
 ['shell','$(command) or $((sum))?','One bracket: the output of a command. Two: arithmetic.'],
 ['proc','Limited direct execution','Programs run directly on the CPU for speed, in user mode, with a timer so the OS always gets control back.'],
 ['sched','Turnaround time','completion − arrival'],
 ['sched','Response time','first run − arrival'],
 ['sched','FCFS: strength and weakness','Simple. Convoy effect: short jobs stuck behind a long one.'],
 ['sched','STCF: strength and weakness','Best average turnaround. Needs job lengths, and can starve long jobs.'],
 ['sched','Round Robin: strength and weakness','Quick response. Poor turnaround, and switching costs time.'],
 ['sched','Round Robin quantum: too small, too big','Too small: time wasted switching. Too big: turns into FCFS.'],
 ['sched','The five MLFQ rules','Higher queue first. Same queue: Round Robin. New jobs start at the top. Use your allotment: move down. Every so often, everyone back to the top.'],
 ['mem','Virtual address → physical address','page = address ÷ page size (whole part), offset = remainder. Physical = frame × page size + offset.'],
 ['mem','Offset bits, page-number bits','Offset bits = log₂(page size). Page-number bits = address bits − offset bits.'],
 ['mem','Internal or external fragmentation?','Internal: waste inside a block you own. External: free memory in pieces too small to use.'],
 ['mem','Page fault or segmentation fault?','Page fault: yours, but not in RAM, so the OS loads it. Segmentation fault: not yours, so the process is stopped.'],
 ['mem','What does the TLB hold?','Recent page → frame translations, so most accesses skip the page table.'],
 ['mem','Dirty bit','Set when a page has been changed, so it must be written back before it is dropped.'],
 ['fs','What is NOT in an inode?','The filename. That is in the directory.'],
 ['fs','What is in an inode?','Size, owner, permissions, times, pointers to data blocks.'],
 ['fs','Three journaling steps','Write to the journal, commit, apply.'],
 ['fs','Crash before or after the commit?','Before: ignore the entry. After: replay it.'],
 ['fs','DMA','The device moves data to and from memory by itself, then interrupts the CPU.'],
 ['conc','What threads share, and what they do not','Share: code, data, heap, open files. Own: stack, registers, program counter.'],
 ['conc','Race condition','The result depends on how the threads happen to interleave.'],
 ['conc','Lock or join()?','Lock: one at a time in the critical section. join(): wait for a thread to finish. join does not stop a race.'],
 ['conc','Four conditions for deadlock','Mutual exclusion, hold and wait, no pre-emption, circular wait.'],
 ['conc','Easiest way to prevent deadlock','Everyone takes the locks in the same order. That breaks circular wait.'],
 ['conc','Deadlock, livelock, starvation','Stuck waiting for each other. Busy but getting nowhere. One never gets a turn.'],
 ['shell','$0, $1, $#, $@, $?','Script name, first argument, number of arguments, all arguments, last exit status.'],
 ['shell','Three steps to run a new script','#!/bin/bash on line 1, chmod +x script.sh, ./script.sh'],
 ['shell','> and >> and |','Replace a file, add to a file, feed one command\'s output to the next.']
);

/* ---------- the calculations ---------- */
// Jobs are {n:name, at:arrival, need:burst}. Each policy returns the timeline as [name,start,end] pieces.
const addSeg=(tl,n,s,e)=>{ const last=tl[tl.length-1]; if(last&&last[0]===n&&last[2]===s) last[2]=e; else tl.push([n,s,e]) };
const byArrival=jobs=>[...jobs].sort((a,b)=>a.at-b.at||(a.n<b.n?-1:1));
function fcfs(jobs){ const tl=[]; let t=0; for(const j of byArrival(jobs)){ t=Math.max(t,j.at); addSeg(tl,j.n,t,t+j.need); t+=j.need } return tl }
// least time remaining; a tie stays with the job already running, then goes to the earlier arrival, then A before B
function stcf(jobs){ const js=byArrival(jobs).map(j=>({...j,left:j.need})), tl=[]; let t=0, cur=null;
  for(;;){ const alive=js.filter(j=>j.left>0); if(!alive.length) return tl;
    const ready=alive.filter(j=>j.at<=t), next=Math.min(...alive.filter(j=>j.at>t).map(j=>j.at));
    if(!ready.length){ t=next; continue }
    const least=Math.min(...ready.map(j=>j.left)), j=ready.includes(cur)&&cur.left===least?cur:ready.find(x=>x.left===least), run=Math.min(j.left,next-t);
    addSeg(tl,j.n,t,t+run); j.left-=run; t+=run; cur=j } }
// a job that arrives just as a quantum ends joins the queue ahead of the job that was running
function rr(jobs,q){ const js=byArrival(jobs).map(j=>({...j,left:j.need})), tl=[], queue=[]; let t=0, i=0;
  const arrive=()=>{ while(i<js.length&&js[i].at<=t) queue.push(js[i++]) };
  for(arrive();queue.length||i<js.length;){ if(!queue.length){ t=js[i].at; arrive() }
    const j=queue.shift(), run=Math.min(q,j.left); tl.push([j.n,t,t+run]); j.left-=run; t+=run; arrive(); if(j.left) queue.push(j) }
  return tl }
const stats=(jobs,tl)=>jobs.map(j=>{ const mine=tl.filter(s=>s[0]===j.n), done=Math.max(...mine.map(s=>s[2])), first=Math.min(...mine.map(s=>s[1])); return {n:j.n,done,first,tat:done-j.at,resp:first-j.at} });
const mean=a=>sum(a)/a.length, two=x=>String(+x.toFixed(2)), typedNum=x=>[...new Set([two(x),x.toFixed(2),x.toFixed(1)].filter(s=>Math.abs(s-x)<.006))];
const tlText=tl=>tl.map(([n,s,e])=>`${n} ${s}–${e}`).join(', ');
const jobTable=js=>S('Process  Arrival  CPU time\n'+js.map(j=>`${j.n.padEnd(9)}${String(j.at).padEnd(9)}${j.need}`).join('\n'));
const jobCase=(together)=>{ const n=3, at=together?[0,0,0]:[0,rnd(1,4),rnd(2,7)]; return 'ABC'.slice(0,n).split('').map((c,i)=>({n:c,at:at[i],need:i===0&&!together?rnd(5,12):rnd(2,8)})) };
// options for an average, to 2 decimal places, smallest first
const avgQ=(ans,wrongs)=>{ const a=two(ans), w=[...new Set(wrongs.filter(x=>x>=0).map(two))].filter(x=>x!==a); if(w.length<3) return null;
  const all=[a,...shuf(w).slice(0,3)].sort((x,y)=>x-y); return {opts:all,a:all.indexOf(a),typed:typedNum(ans)} };
const intQ=(ans,wrongs)=>{ const o=numQ(ans,wrongs); return o&&{...o,typed:[String(ans)]} };
const POL={FCFS:js=>fcfs(js),STCF:js=>stcf(js)};
const RULE_RR='A process that arrives just as a quantum ends joins the queue ahead of the one that was running.';

// the size of the practice questions: five processes, called P1 to P5
const fiveCase=()=>{ let at=0; return [1,2,3,4,5].map(i=>({n:'P'+i,at:i===1?0:(at+=rnd(1,4)),need:rnd(2,9)})) };
const avgGen=(name,run,what,jobs=jobCase)=>()=>{ const js=jobs(), q=name==='Round Robin'?rnd(1,3):0, tl=run(js,q), st=stats(js,tl), key=what==='turnaround'?'tat':'resp', ans=mean(st.map(s=>s[key]));
  const other=[fcfs(js),stcf(js),rr(js,q||2)].map(t=>mean(stats(js,t).map(s=>s[key])));
  const o=avgQ(ans,[...other,mean(st.map(s=>what==='turnaround'?s.done:s.first)),mean(st.map(s=>what==='turnaround'?s.resp:s.tat)),ans+1,ans+2/3]);
  return o&&{q:`Average ${what} time under ${name}${q?` with a quantum of ${q}`:''}? Answer to 2 decimal places.${q?' '+RULE_RR:''}`,...jobTable(js),...o,
    why:`Timeline: ${tlText(tl)}. ${what==='turnaround'?'Turnaround = completion − arrival':'Response = first run − arrival'}: ${st.map(s=>`${s.n} = ${what==='turnaround'?s.done:s.first} − ${js.find(j=>j.n===s.n).at} = ${s[key]}`).join(', ')}. Average = ${sum(st.map(s=>s[key]))} ÷ ${js.length} = ${two(ans)}.`,
    chk:{k:'sched',js,name,q,what,ans}} };
const doneGen=(name,run,jobs=jobCase)=>()=>{ const js=jobs(), q=name==='Round Robin'?rnd(2,3):0, tl=run(js,q), st=stats(js,tl), s=pick(st);
  const o=intQ(s.done,[...st.map(x=>x.done),s.tat,s.done+1,s.done-1,s.done+2]);
  return o&&{q:`At what time does process ${s.n} finish under ${name}${q?` with a quantum of ${q}`:''}?${q?' '+RULE_RR:''}`,...jobTable(js),...o,why:`Timeline: ${tlText(tl)}. The last piece of ${s.n} ends at ${s.done}.`,chk:{k:'done',js,name,q,n:s.n,ans:s.done}} };

const POW=n=>`2${String(n).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`;
const frames=(n,max)=>shuf(Array.from({length:max},(_,i)=>i)).slice(0,n);
const vaCase=()=>{ const size=pick([16,32,64,128,256]), n=pick([4,8]), pt=frames(n,16), vpn=rnd(1,n-1), off=rnd(1,size-1); return {size,n,pt,vpn,off,va:vpn*size+off,pa:pt[vpn]*size+off} };
const ptText=pt=>S('Page  Frame\n'+pt.map((f,i)=>`${String(i).padEnd(6)}${f}`).join('\n'));

GENS.push(
 ['sched',avgGen('FCFS',fcfs,'turnaround')],['sched',avgGen('STCF',stcf,'turnaround')],['sched',avgGen('Round Robin',rr,'turnaround')],
 ['sched',avgGen('FCFS',fcfs,'response')],['sched',avgGen('STCF',stcf,'response')],['sched',avgGen('Round Robin',rr,'response')],
 ['sched',doneGen('STCF',stcf)],['sched',doneGen('Round Robin',rr)],
 ['sched',avgGen('STCF',stcf,'turnaround',fiveCase)],['sched',avgGen('FCFS',fcfs,'turnaround',fiveCase)],['sched',doneGen('STCF',stcf,fiveCase)],
 ['mem',()=>{ const po=rnd(4,8), v=po+rnd(2,5), m=po+rnd(1,4), kind=rnd(0,5), names=['virtual pages','physical frames','bits in a virtual address','bits in a physical address','bits for the virtual page number (VPN)','bits for the frame number (PFN)'], val=[2**(v-po),2**(m-po),v,m,v-po,m-po], ans=val[kind];
   const o=intQ(ans,kind<2?[val[1-kind],2**po,ans*2,ans/2,val[4+kind]]:[...val.slice(2),po,ans+1,ans+2]);
   return o&&{q:`How many ${names[kind]} are there?`,...S(`Virtual address space  ${commas(2**v)} bytes\nPhysical RAM           ${commas(2**m)} bytes\nPage and frame size    ${commas(2**po)} bytes`),...o,
     why:[`${commas(2**v)} ÷ ${commas(2**po)} = ${ans} pages.`,`${commas(2**m)} ÷ ${commas(2**po)} = ${ans} frames.`,`${commas(2**v)} = ${POW(v)}, so ${v} bits.`,`${commas(2**m)} = ${POW(m)}, so ${m} bits.`,`Virtual address ${v} bits, offset ${po} bits (${commas(2**po)} = ${POW(po)}): ${v} − ${po} = ${ans}.`,`Physical address ${m} bits, offset ${po} bits (${commas(2**po)} = ${POW(po)}): ${m} − ${po} = ${ans}.`][kind],chk:{k:'sizes',va:2**v,ram:2**m,size:2**po,kind,ans}} }],
 ['fs',()=>{ const files=shuf(['notes.txt','cv.pdf','log.txt','data.csv','todo.txt']), ops=[], open={}, lines=[]; let n=0; const lowest=()=>{ let i=3; while(open[i]) i++; return i };
   const total=rnd(4,6); for(let i=0;i<total;i++){ const held=Object.keys(open); if(i===total-1||held.length<2||Math.random()<.55&&n<4){ const f=files[n++], fd=lowest(); open[fd]=f; ops.push('o'); lines.push(`open("${f}")`) } else { const fd=+pick(held); delete open[fd]; ops.push(fd); lines.push(`close(${fd})`) } }
   if(!ops.some(x=>x!=='o')) return null; const ans=+Object.keys(open).find(k=>open[k]===files[n-1]), o=intQ(ans,[3,4,5,6,2+n,0]);
   return o&&{q:'A process starts with descriptors 0, 1 and 2 in use, and every call succeeds. What does the last open return?',...S(lines.join('\n')),...o,why:`open gives the lowest number not in use. By the last line the open files ${Object.keys(open).length>1?`have taken ${Object.keys(open).filter(k=>+k!==ans).join(', ')}`:'have all been closed'}, so it is ${ans}.`,chk:{k:'fd',ops,ans}} }],
 ['sched',()=>{ const js=jobCase(), q=2, name=pick(['STCF','Round Robin']), tl=name==='STCF'?stcf(js):rr(js,q), end=tl[tl.length-1][2], t=rnd(3,end-1), seg=tl.find(s=>s[1]<=t&&t<s[2]); if(!seg) return null;
   const opts=['A','B','C','The CPU is idle'];
   return {q:`Which process is on the CPU between time ${t} and ${t+1} under ${name}${name==='STCF'?'':` with a quantum of ${q}`}?${name==='STCF'?'':' '+RULE_RR}`,...jobTable(js),opts,a:opts.indexOf(seg[0]),typed:[seg[0]],why:`Timeline: ${tlText(tl)}.`,chk:{k:'at',js,name,q:name==='STCF'?0:q,t,ans:seg[0]}} }],
 ['sched',()=>{ const at=rnd(0,20), first=at+rnd(1,15), done=first+rnd(3,30), tat=Math.random()<.5, ans=tat?done-at:first-at, o=intQ(ans,[done-at,first-at,done-first,done,first,ans+1]);
   return o&&{q:`A process arrives at ${at}, first runs at ${first} and finishes at ${done}. What is its ${tat?'turnaround':'response'} time?`,...o,why:tat?`Completion − arrival = ${done} − ${at} = ${ans}.`:`First run − arrival = ${first} − ${at} = ${ans}.`,chk:{k:'metric',at,first,done,tat,ans}} }],
 ['sched',()=>{ const slice=pick([5,10,20]), t=slice*rnd(0,3)+rnd(1,slice-1), lvl=Math.min(2,Math.floor(t/slice)), names=['Q2 (top)','Q1 (middle)','Q0 (bottom)','It has left the scheduler'];
   return {q:`MLFQ has three queues, Q2 (top), Q1 and Q0. A process may use ${slice} ms at a level before it moves down. One long process has the CPU to itself from time 0 and never waits. Which queue is it in at ${t} ms? There is no priority boost.`,opts:names,a:lvl,why:`It uses ${slice} ms in Q2, then ${slice} ms in Q1, then stays in Q0. At ${t} ms it has used ${Math.floor(t/slice)} full allotment${Math.floor(t/slice)===1?'':'s'}, so it is in ${names[lvl].slice(0,2)}.`,chk:{k:'mlfq',slice,t,ans:names[lvl]}} }],

 ['mem',()=>{ const c=vaCase(), o=intQ(c.pa,[c.pt[c.vpn]*c.size,c.vpn*c.size+c.off,c.pt[c.vpn]+c.off,c.pt[(c.vpn+1)%c.n]*c.size+c.off,c.pt[c.vpn]*c.size+c.off+c.size,c.pt[c.vpn-1]*c.size+c.off]);
   return o&&{q:`Pages are ${c.size} bytes. What physical address does virtual address ${c.va} map to?`,...ptText(c.pt),...o,why:`${c.va} ÷ ${c.size} = page ${c.vpn}, remainder ${c.off}. Page ${c.vpn} is in frame ${c.pt[c.vpn]}. ${c.pt[c.vpn]} × ${c.size} + ${c.off} = ${c.pa}.`,chk:{k:'pa',size:c.size,pt:c.pt,va:c.va,ans:c.pa}} }],
 ['mem',()=>{ const c=vaCase(), page=Math.random()<.5, ans=page?c.vpn:c.off, o=intQ(ans,[c.vpn,c.off,c.vpn+1,c.vpn-1,c.off+1,c.size-c.off,c.pt[c.vpn]]);
   return o&&{q:`Pages are ${c.size} bytes. What is the ${page?'page number':'offset'} of virtual address ${c.va}?`,...o,why:`${c.va} = ${c.vpn} × ${c.size} + ${c.off}: page ${c.vpn}, offset ${c.off}.`,chk:{k:page?'vpn':'off',size:c.size,va:c.va,ans}} }],
 ['mem',()=>{ const c=vaCase(), o=intQ(c.va,[c.pa,c.vpn*c.size,c.va+c.size,c.va-c.size,c.pt[c.vpn]*c.size+c.vpn,c.off]);
   return o&&{q:`Pages are ${c.size} bytes. Which virtual address maps to physical address ${c.pa}?`,...ptText(c.pt),...o,why:`${c.pa} ÷ ${c.size} = frame ${c.pt[c.vpn]}, remainder ${c.off}. Frame ${c.pt[c.vpn]} holds page ${c.vpn}. ${c.vpn} × ${c.size} + ${c.off} = ${c.va}.`,chk:{k:'back',size:c.size,pt:c.pt,pa:c.pa,ans:c.va}} }],
 ['mem',()=>{ const bits=rnd(10,32), po=rnd(4,Math.min(12,bits-2)), size=2**po, off=Math.random()<.5, ans=off?po:bits-po, o=intQ(ans,[po,bits-po,bits,po+1,ans-1,ans+1,ans+2]);
   return o&&{q:`Virtual addresses are ${bits} bits and pages are ${commas(size)} bytes. How many bits are the ${off?'offset':'page number'}?`,...o,why:`${commas(size)} = ${POW(po)}, so the offset is ${po} bits. The page number is the rest: ${bits} − ${po} = ${bits-po} bits.`,chk:{k:'bits',bits,size,off,ans}} }],
 ['mem',()=>{ const a=rnd(8,16), po=rnd(4,a-3), ans=2**(a-po), o=intQ(ans,[2**po,2**a,ans*2,ans/2,a-po]);
   return o&&{q:`An address space is ${commas(2**a)} bytes and pages are ${commas(2**po)} bytes. How many pages is that?`,...o,why:`${commas(2**a)} ÷ ${commas(2**po)} = ${commas(ans)}, or ${POW(a)} ÷ ${POW(po)} = ${POW(a-po)}. A simple page table has one entry for each.`,chk:{k:'pages',va:2**a,size:2**po,ans}} }],
 ['mem',()=>{ const m=rnd(12,30), po=rnd(6,Math.min(12,m-3)), ans=m-po, o=intQ(ans,[po,m,ans+1,ans-1,ans+2]);
   return o&&{q:`Physical memory is ${POW(m)} bytes and pages are ${commas(2**po)} bytes. How many bits are needed for a frame number?`,...o,why:`Memory holds ${POW(m)} ÷ ${POW(po)} = ${POW(m-po)} frames, so a frame number is ${ans} bits.`,chk:{k:'pfn',m,size:2**po,ans}} }],
 ['mem',()=>{ const kb=pick([2,4,8]), size=kb*1024, need=rnd(1,6)*size+rnd(20,size-20), pages=Math.ceil(need/size), ans=pages*size-need, o=intQ(ans,[need%size,ans+size,size,Math.abs(ans-100),need-size]);
   return o&&{q:`Pages are ${commas(size)} bytes. A process needs ${commas(need)} bytes. How many bytes are lost to internal fragmentation?`,...o,why:`It needs ${pages} pages = ${commas(pages*size)} bytes. ${commas(pages*size)} − ${commas(need)} = ${commas(ans)} unused in the last page.`,chk:{k:'waste',size,need,ans}} }],
 ['mem',()=>{ const size=pick([16,32,64]), pt=frames(4,16), kinds=shuf(['ok','disk','bad','ok']), i=rnd(0,3), off=rnd(0,size-1), va=i*size+off, k=kinds[i];
   const opts=['It is translated to a physical address','Page fault: the OS loads the page','Invalid access: the page is not mapped'];
   return {q:`Pages are ${size} bytes. A process reads virtual address ${va}. What happens?`,...S('Page  Frame  Present\n'+pt.map((f,p)=>kinds[p]==='bad'?'':`${p}     ${(kinds[p]==='ok'?String(f):'--').padEnd(7)}${kinds[p]==='ok'?1:0}`).filter(Boolean).join('\n')+'\nPages not listed are unmapped.'),opts,a:{ok:0,disk:1,bad:2}[k],
     why:`${va} ÷ ${size} = page ${i}. ${k==='ok'?`It is present, in frame ${pt[i]}, so the address is ${pt[i]*size+off}.`:k==='disk'?'It is listed with Present = 0: mapped, but not in RAM. The OS loads it and the instruction runs again.':'It is not in the table, so it is unmapped: an invalid access, with no physical address.'}`,chk:{k:'fault',size,va,kinds,ans:k}} }],

 ['fs',()=>{ const kb=pick([1,2,4]), size=kb*1024, bytes=rnd(1,9)*size+rnd(1,size-1), ans=Math.ceil(bytes/size), o=intQ(ans,[ans-1,ans+1,ans*2,ans+2]);
   return o&&{q:`Disk blocks are ${kb} KB (${commas(size)} bytes). How many data blocks does a file of ${commas(bytes)} bytes need?`,...o,why:`${commas(bytes)} ÷ ${commas(size)} = ${(bytes/size).toFixed(2)}, rounded up to ${ans}. A block belongs to one file, even when it is not full.`,chk:{k:'blocks',size,bytes,ans}} }],
 ['fs',()=>{ const a=rnd(2,20)*10, b=rnd(1,9)*10, c=rnd(1,9)*10, ans=a+b, o=intQ(ans,[a,b,a+b+c,a+b-1,c]);
   return o&&{q:`A process opens a file, reads ${a} bytes, reads ${b} more, then starts a read of ${c}. Counting from 0, at which byte does that last read begin?`,...o,why:`The offset starts at 0 and moves on with each read: ${a} + ${b} = ${ans}. The file is assumed to be long enough.`,chk:{k:'offset',a,b,ans}} }],
 ['fs',()=>{ const d=[rnd(4,7),rnd(0,7),rnd(0,5)], sh=n=>(n&4?'r':'-')+(n&2?'w':'-')+(n&1?'x':'-'), ans=d.map(sh).join(''), o=strQ(ans,[[d[2],d[1],d[0]],[d[0],d[2],d[1]],d.map(n=>7-n),[d[0],d[1]^1,d[2]],[d[0]^2,d[1],d[2]]].map(x=>x.map(sh).join('')));
   return o&&{q:`Which permissions does chmod ${d.join('')} give (owner, group, others)?`,...o,why:`r = 4, w = 2, x = 1. ${d.map(n=>`${n} = ${sh(n)}`).join(', ')}.`,chk:{k:'chmod',d:d.join(''),ans}} }],

 ['proc',()=>{ const n=rnd(1,5), ans=2**n, o=intQ(ans,[n,n+1,2*n,ans-1,ans*2]);
   return o&&{q:`A program calls fork() ${n===1?'once':n+' times in a row'}, with no if. How many processes are there in the end, counting the first?`,...S(Array(n).fill('fork();').join('\n')),...o,why:`Every process that reaches a fork() becomes two, so the number doubles each time: ${POW(n)} = ${ans}.`,chk:{k:'fork',n,ans}} }],
 ['proc',()=>{ const v=rnd(2,20), d=rnd(1,9), set=Math.random()<.5, kid=set?v+d+rnd(1,20):v+d, parent=Math.random()<.65, ans=parent?v:kid, o=intQ(ans,[v,kid,v+kid,0,kid+d]);
   return o&&{q:`What number does the ${parent?'parent':'child'} print?`,...S(`import os\nx = ${v}\npid = os.fork()\nif pid == 0:\n    x = ${set?kid:`x + ${d}`}\n${parent?'':'    print(x)\n'}    os._exit(0)\nelse:\n    os.wait()\n${parent?'    print(x)':'    print("done")'}`),...o,
     why:parent?`The child changed its own copy to ${kid}. The parent's memory is separate, so its x is still ${v}. wait() only makes the parent pause.`:`The child starts with a copy of x = ${v} and changes that copy to ${kid}.`,chk:{k:'forkvar',v,d,kid,set,parent,ans}} }],
 ['shell',()=>{ const w=shuf(['tea','milk','rice','soap','eggs','jam']).slice(0,rnd(3,4)), op=w.map((_,i)=>i&&Math.random()<.6?'>>':'>'), at=op.lastIndexOf('>'), j=a=>a.join(', '), ans=j(w.slice(at)), o=strQ(ans,[j(w),w[w.length-1],j(w.slice(1)),j(w.slice(0,-1)),w[0],j([...w].reverse())]);
   return o&&{q:'What is in the file at the end, from top to bottom?',...S(w.map((x,i)=>`echo ${x} ${op[i]} list.txt`).join('\n')),...o,why:`> replaces the whole file and >> adds to the end. The last > is on "${w[at]}", so everything before it is gone.`,chk:{k:'redir',w,op,ans}} }],
 ['shell',()=>{ const p=['home','ana',...shuf(['uni','lab1','code','notes','work']).slice(0,rnd(2,3))], up=rnd(1,2), into=Math.random()<.4?pick(['music','old','tmp']):'', path=a=>'/'+a.join('/'), end=p.slice(0,-up), ans=path(into?[...end,into]:end), add=a=>path(into?[...a,into]:a);
   const o=strQ(ans,[add(p),path(p),add(p.slice(0,-1)),add(p.slice(0,-2)),add(p.slice(0,1)),path(end)]);
   return o&&{q:'What does the last command print?',...S(`$ pwd\n${path(p)}\n$ cd ${Array(up).fill('..').join('/')}${into?'/'+into:''}\n$ pwd`),...o,why:`Each .. goes up one level: ${up===1?'one level':'two levels'} up from ${path(p)} is ${path(end)}.${into?` Then it goes down into ${into}.`:''}`,chk:{k:'cd',p,up,into,ans}} }],
 ['shell',()=>{ const w=shuf(['north','east','cat','dog','sun','moon']).slice(0,rnd(2,4)), i=rnd(1,w.length), sep=pick(['/','-',':']), ans=w[i-1]+sep+w.length, o=strQ(ans,[w[i-1]+sep+(w.length+1),'./go.sh'+sep+w.length,w[i%w.length]+sep+w.length,w[i-1]+sep+(w.length-1)]);
   return o&&{q:'What does the script print?',...S(`$ cat go.sh\n#!/bin/bash\necho "$${i}${sep}$#"\n$ ./go.sh ${w.join(' ')}`),...o,why:`$${i} is argument number ${i}: ${w[i-1]}. $# is how many arguments there are: ${w.length}. The script's own name is $0 and is not counted.`,chk:{k:'argcount',w,i,sep,ans}} }],
 ['proc',()=>{ const a=rnd(1,3), f=rnd(1,3), b=rnd(1,3), ans=a+b*2**f, o=intQ(ans,[a+b,(a+b)*2**f,a+b*f,b*2**f,a+b*2,a+b*(f+1)]);
   return o&&{q:'How many lines does this program print in total?',...S(['import os',...Array(a).fill('print("before")'),...Array(f).fill('os.fork()'),...Array(b).fill('print("after")')].join('\n')),...o,
     why:`${a} line${a===1?'':'s'} before any fork. Then ${f} fork${f===1?'':'s'} make ${2**f} processes, and each prints ${b}: ${a} + ${2**f} × ${b} = ${ans}.`,chk:{k:'forkprint',a,f,b,ans}} }],
 ['proc',()=>{ const cpu=pick([1,2,4]), ms=rnd(1,20), ans=cpu*ms, o=intQ(ans,[ms,cpu,ans*10,ans*1000,ans+ms]);
   return o&&{q:`A CPU runs ${cpu} billion instructions a second. A process waits ${ms} ms for the network. How many MILLION instructions could the CPU run for others in that time?`,...o,why:`${cpu} billion a second is ${cpu} million a millisecond. ${cpu} × ${ms} = ${ans} million. This is why a waiting process gives up the CPU.`,chk:{k:'wait',cpu,ms,ans}} }],
 ['proc',()=>{ const ev=shuf([['is chosen by the scheduler','Running'],['asks to read a file on disk','Waiting'],['gets its data from the disk','Ready']]), path=[['is chosen by the scheduler','Running'],['asks to read a file on disk','Waiting'],['gets its data from the disk','Ready'],['is chosen by the scheduler again','Running'],['uses up its time slice','Ready']], n=rnd(1,5), ans=path[n-1][1], opts=['Ready','Running','Waiting','Terminated'];
   return {q:'A process starts in the Ready state. What state is it in after these events?',...S(path.slice(0,n).map((e,i)=>`${i+1}. It ${e[0]}`).join('\n')),opts,a:opts.indexOf(ans),typed:[ans],why:`Ready → ${path.slice(0,n).map(e=>e[1]).join(' → ')}.`,chk:{k:'states',n,ans}} }],

 ['conc',()=>{ // two threads each add to a shared variable; their steps are interleaved at random
   const x0=rnd(0,20), add={T1:rnd(1,9),T2:rnd(1,9)}; if(add.T1===add.T2) return null;
   const left={T1:['read','add','write'],T2:['read','add','write']}, reg={}, lines=[]; let x=x0; const ops=[];
   while(left.T1.length||left.T2.length){ const t=pick(['T1','T2'].filter(k=>left[k].length)), op=left[t].shift(); ops.push([t,op]);
     if(op==='read'){reg[t]=x; lines.push(`${t}: read x`)} else if(op==='add'){reg[t]+=add[t]; lines.push(`${t}: add ${add[t]}`)} else {x=reg[t]; lines.push(`${t}: write x`)} }
   const both=x0+add.T1+add.T2, o=intQ(x,[both,x0+add.T1,x0+add.T2,x0,both+1]);
   return o&&{q:`x starts at ${x0}. Two threads run without a lock, and their steps happen in this order. What is x at the end?`,...S(lines.join('\n')),...o,why:x===both?`One thread finished writing before the other read, so nothing was lost: ${x0} + ${add.T1} + ${add.T2} = ${x}.`:`Both read x before the other had written it, so one update is lost. The last write leaves ${x}, not ${both}.`,chk:{k:'race',x0,add,ops,ans:x}} }],
 ['conc',()=>{ const t=rnd(2,8), k=pick([50,100,200,500,1000]), ans=t*k, o=intQ(ans,[k,t,ans-k,ans+k,ans-1]);
   return o&&{q:`A counter starts at 0. ${t} threads each add 1 to it ${commas(k)} times, always holding the same lock. What is the counter after all of them have been joined?`,...o,why:`With the lock no update is lost: ${t} × ${commas(k)} = ${commas(ans)}. Without it, it could be anything up to that.`,chk:{k:'locked',t,n:k,ans}} }],
 ['conc',()=>{ const total=rnd(3,12), threads=rnd(2,5), each=rnd(2,5), tries=threads*each; if(tries===total) return null; const ans=Math.max(0,tries-total), o=intQ(ans,[total,tries,Math.abs(total-tries)+1,threads,ans+2]);
   return o&&{q:`${total} tickets are on sale. ${threads} threads each ask for a ticket ${each} times. The function is correctly locked and returns None when they have run out. How many of the calls return None?`,...o,why:`${threads} × ${each} = ${tries} calls for ${total} tickets. ${tries>total?`${tries} − ${total} = ${ans} get None.`:'There is a ticket for every call, so none of them do.'} The order varies; the count does not.`,chk:{k:'tickets',total,tries,ans}} }],
 ['conc',()=>{ const v=rnd(1,5), w=v+rnd(1,5), s=rnd(0,w-v), ans=w-v-s, o=intQ(ans,[w-v,w,v,s,ans+1,ans+2]);
   return o&&{q:`A semaphore starts at ${v}. ${w} threads call wait (acquire) on it, then signal (release) is called ${s} time${s===1?'':'s'}. How many threads are still blocked?`,...o,why:`The first ${v} get through and ${w-v} block. ${s?`Each signal lets one more through: ${w-v} − ${s} = ${ans}.`:`With no signals, all ${ans} stay blocked.`}`,chk:{k:'sem',v,w,s,ans}} }],

 ['shell',()=>{ const words=shuf(['red','blue','green','pink','gold','grey']).slice(0,rnd(3,5)), count=Math.random()<.4, i=rnd(1,words.length), ans=count?String(words.length):words[i-1], o=count?intQ(words.length,[words.length+1,words.length-1,words.length+2,0]):strQ(ans,[...words,'./show.sh']);
   return o&&{q:`What does echo ${count?'$#':'$'+i} print inside the script?`,...S('$ ./show.sh '+words.join(' ')),...o,typed:[ans],why:count?`$# is the number of arguments, not counting the script name: ${ans}.`:`$0 is ./show.sh, so $${i} is argument ${i}: ${ans}.`,chk:{k:'args',words,count,i,ans}} }],
 ['shell',()=>{ const a=rnd(1,4), b=a+rnd(2,5), ans=sum(Array.from({length:b-a+1},(_,i)=>a+i)), o=intQ(ans,[ans-b,ans+b+1,b-a+1,ans-a,b]);
   return o&&{q:'What does this script print?',...S(`total=0\nfor i in {${a}..${b}}\ndo\n  total=$((total + i))\ndone\necho $total`),...o,why:`{${a}..${b}} includes both ends: ${Array.from({length:b-a+1},(_,i)=>a+i).join(' + ')} = ${ans}.`,chk:{k:'loop',a,b,ans}} }],
 ['shell',()=>{ const x=rnd(7,40), y=rnd(2,6), op=pick(['/','%']), ans=op==='/'?Math.floor(x/y):x%y, o=intQ(ans,[Math.floor(x/y),x%y,Math.ceil(x/y),x*y,x-y,ans+1]);
   return o&&{q:`What does echo $((${x} ${op} ${y})) print?`,...o,why:op==='/'?`Bash divides whole numbers and drops the remainder: ${ans}.`:`% is the remainder: ${x} = ${Math.floor(x/y)} × ${y} + ${ans}.`,chk:{k:'arith',x,y,op,ans}} }]
);

/* ---------- "complete the code": concurrency and the shell ---------- */
FILLGENS.push(
 ()=>['proc','Complete the line that creates a child process.','pid = os.___()',[['fork']],'It returns twice: the child\'s PID in the parent, 0 in the child.',['fork']],
 ()=>['proc','Complete the lines that print this process\'s ID and then its parent\'s.','print(os.___())\nprint(os.___())',[['getpid'],['getppid']],'The extra p is for parent.',['getpid','getppid']],
 ()=>['proc','Complete the line where the parent waits for its child to finish.','child, status = os.___()',[['wait']],'It returns the child\'s PID and its exit status, and clears up the zombie.',['wait']],
 ()=>['proc','Complete the child, so that it turns into the date command.','if pid == ___:\n    os.___("date", ["date"])',[['0'],['execvp']],'execvp looks the program up on the PATH. The first item in the list is the name of the command.',['0','execvp']],
 ()=>['conc','Complete the program so that the two threads can overlap, and the total is printed only when both are done.','a.start()\nb.___()\na.___()\nb.join()\nprint(total)',[['start'],['join']],'Start both, then join both. The total itself still needs a lock.',['start','join']],
 ()=>['conc','Complete the line that creates a thread which will call sell("North").','t = threading.Thread(target=sell, ___=("North",))',[['args']],'args is a tuple, so one value needs a comma after it.',['args']],
 ()=>['conc','Complete the line that creates the lock.','self.lock = threading.___()',[['lock']],'One lock object, shared by every thread that touches the data.',['Lock']],
 ()=>['conc','Complete the line that creates a thread to run work().','t = threading.___(___=work)',[['thread'],['target']],'target is the function itself, with no brackets: work, not work().',['Thread','target']],
 ()=>['conc','Complete the lines that start a thread and wait for it to finish.','t.___()\nt.___()',[['start'],['join']],'start begins it; join waits for it.',['start','join']],
 ()=>['conc','Complete the critical section, using explicit calls.','lock.___()\ncount = count + 1\nlock.___()',[['acquire'],['release']],'with lock: does both, and releases even if there is an error.',['acquire','release']],
 ()=>['conc','Complete the code so the update is protected and the lock is always released.','___ lock:\n    balance = balance - amount',[['with']],'with acquires the lock on the way in and releases it on the way out.',['with']],
 ()=>['shell','Complete the command that lets you run the script.','___ +x tidy.sh',[['chmod']],'+x adds execute permission.',['chmod']],
 ()=>['shell','Complete the decision.','if [ $n -gt 10 ]; ___\n  echo "big"\n___',[['then'],['fi']],'if … then … fi.',['then','fi']],
);
// Nightmare papers are typed answers only, so the calculations join the pool as well: a few on each of the main topics.
// This genFill replaces the one in co2101/kit.js because a calculation brings its table with it.
// Each slot has its own share of the topic's generators, so one paper cannot ask the same calculation twice.
const asTyped=q=>{ const was=level; level='normal'; try{ return typedQ(q) }finally{ level=was } };   // whatever difficulty is saved in this browser
// Nothing is generated while this file loads (the home page loads it without the engine), and nothing is remembered between
// calls (the marking server has to be able to rebuild a paper from its seed).
for(const [t,slots] of Object.entries({sched:4,mem:4,frag:3,conc:3,ip:2,proc:1,fs:1,shell:2})) for(let k=0;k<slots;k++) FILLGENS.push(()=>{
  const able=GENS.filter(g=>g[0]===t&&Array.from({length:5},()=>asTyped(genFrom(g))).every(q=>q.t==='fill')), mine=able.filter((_,i)=>i%slots===k);
  for(;;){ const q=asTyped(genFrom(pick(mine))); if(q.t==='fill') return {...q,calc:true} } });
function genFill(f){ const g=(f||pick(FILLGENS))(); if(!Array.isArray(g)) return g;
  const [topic,q,code,a,why,show]=g; return {t:'fill',topic,q,code,a,why,show,hint:KIT.fillHint} }
