/* ------------
   Shell.ts

   The OS Shell - The "command line interface" (CLI) for the console.

    Note: While fun and learning are the primary goals of all enrichment center activities,
          serious injuries may occur when trying to write your own Operating System.
   ------------ */
// TODO: Write a base class / prototype for system services and let Shell inherit from it.
var TSOS;
(function (TSOS) {
    class Shell {
        promptStr = ">";
        // Wait to print the next prompt until a launched program finishes.
        waitingForProcessPrompt = false;
        commandList = [];
        curses = "[fuvg],[cvff],[shpx],[phag],[pbpxfhpxre],[zbgureshpxre],[gvgf]";
        apologies = "[sorry]";
        constructor() {
        }
        init() {
            var sc;
            // ver
            sc = new TSOS.ShellCommand(this.shellVer, "ver", "- Displays the current version data.");
            this.commandList[this.commandList.length] = sc;
            // date
            sc = new TSOS.ShellCommand(this.shellDate, "date", "- Displays the current date and time.");
            this.commandList[this.commandList.length] = sc;
            // whereami
            sc = new TSOS.ShellCommand(this.shellWhereAmI, "whereami", "- Displays your current location.");
            this.commandList[this.commandList.length] = sc;
            // fortune
            sc = new TSOS.ShellCommand(this.shellFortune, "fortune", "- Displays a random ClynchOS fortune.");
            this.commandList[this.commandList.length] = sc;
            // status
            sc = new TSOS.ShellCommand(this.shellStatus, "status", "<string> - Sets the current status message.");
            this.commandList[this.commandList.length] = sc;
            // help
            sc = new TSOS.ShellCommand(this.shellHelp, "help", "- This is the help command. Seek help.");
            this.commandList[this.commandList.length] = sc;
            // shutdown
            sc = new TSOS.ShellCommand(this.shellShutdown, "shutdown", "- Shuts down the virtual OS but leaves the underlying host / hardware simulation running.");
            this.commandList[this.commandList.length] = sc;
            // cls
            sc = new TSOS.ShellCommand(this.shellCls, "cls", "- Clears the screen and resets the cursor position.");
            this.commandList[this.commandList.length] = sc;
            // man
            sc = new TSOS.ShellCommand(this.shellMan, "man", "<topic> - Displays the MANual page for <topic>.");
            this.commandList[this.commandList.length] = sc;
            // trace
            sc = new TSOS.ShellCommand(this.shellTrace, "trace", "<on | off> - Turns the OS trace on or off.");
            this.commandList[this.commandList.length] = sc;
            // rot13
            sc = new TSOS.ShellCommand(this.shellRot13, "rot13", "<string> - Does rot13 obfuscation of <string>.");
            this.commandList[this.commandList.length] = sc;
            // prompt
            sc = new TSOS.ShellCommand(this.shellPrompt, "prompt", "<string> - Sets the prompt.");
            this.commandList[this.commandList.length] = sc;
            // bsod
            sc = new TSOS.ShellCommand(this.shellBSOD, "bsod", "- Tests the ClynchOS blue screen error.");
            this.commandList[this.commandList.length] = sc;
            // load
            sc = new TSOS.ShellCommand(this.shellLoad, "load", "- Loads a user program into an available memory partition.");
            this.commandList[this.commandList.length] = sc;
            // run
            sc = new TSOS.ShellCommand(this.shellRun, "run", "<pid> - Runs the specified process.");
            this.commandList[this.commandList.length] = sc;
            // runall
            sc = new TSOS.ShellCommand(this.shellRunAll, "runall", "- Runs all loaded processes.");
            this.commandList[this.commandList.length] = sc;
            // q
            sc = new TSOS.ShellCommand(this.shellQuantum, "q", "<int> - Sets the Round Robin quantum.");
            this.commandList[this.commandList.length] = sc;
            // getschedule
            sc = new TSOS.ShellCommand(this.shellGetSchedule, "getschedule", "- Displays the current CPU scheduling algorithm.");
            this.commandList[this.commandList.length] = sc;
            // setschedule
            sc = new TSOS.ShellCommand(this.shellSetSchedule, "setschedule", "<rr | fcfs | priority> - Sets the CPU scheduling algorithm.");
            this.commandList[this.commandList.length] = sc;
            // ps
            sc = new TSOS.ShellCommand(this.shellPs, "ps", "- Displays the PID and state of all processes.");
            this.commandList[this.commandList.length] = sc;
            // clearmem
            sc = new TSOS.ShellCommand(this.shellClearMem, "clearmem", "- Clears all memory partitions.");
            this.commandList[this.commandList.length] = sc;
            // format
            sc = new TSOS.ShellCommand(this.shellFormat, "format", "[-quick] - Formats the disk or quickly resets allocation metadata.");
            this.commandList[this.commandList.length] = sc;
            // create
            sc = new TSOS.ShellCommand(this.shellCreate, "create", "<filename> - Creates a new empty file on disk.");
            this.commandList[this.commandList.length] = sc;
            // read
            sc = new TSOS.ShellCommand(this.shellRead, "read", "<filename> - Displays the contents of a file.");
            this.commandList[this.commandList.length] = sc;
            // write
            sc = new TSOS.ShellCommand(this.shellWrite, "write", '<filename> "data" - Writes quoted text to a file.');
            this.commandList[this.commandList.length] = sc;
            // delete
            sc = new TSOS.ShellCommand(this.shellDelete, "delete", "<filename> - Deletes a file from disk.");
            this.commandList[this.commandList.length] = sc;
            // ls
            sc = new TSOS.ShellCommand(this.shellLs, "ls", "[-a] - Lists files; -a includes hidden files, sizes, and creation dates.");
            this.commandList[this.commandList.length] = sc;
            // copy
            sc = new TSOS.ShellCommand(this.shellCopy, "copy", "<source> <destination> - Copies a file to a new filename.");
            this.commandList[this.commandList.length] = sc;
            // link
            sc = new TSOS.ShellCommand(this.shellLink, "link", "<file1> <file2> - Creates a hard link to shared file data.");
            this.commandList[this.commandList.length] = sc;
            // rename
            sc = new TSOS.ShellCommand(this.shellRename, "rename", "<current> <new> - Renames an existing file.");
            this.commandList[this.commandList.length] = sc;
            // alias
            sc = new TSOS.ShellCommand(this.shellAlias, "alias", "<command1> <command2> - Creates an alternate name for a shell command.");
            this.commandList[this.commandList.length] = sc;
            // recover
            sc = new TSOS.ShellCommand(this.shellRecover, "recover", "<filename> - Recovers a deleted file if its data is intact.");
            this.commandList[this.commandList.length] = sc;
            // chkdsk
            sc = new TSOS.ShellCommand(this.shellChkdsk, "chkdsk", "- Reclaims data blocks not referenced by any active file.");
            this.commandList[this.commandList.length] = sc;
            // defrag
            sc = new TSOS.ShellCommand(this.shellDefrag, "defrag", "- Packs active file data into consecutive disk blocks.");
            this.commandList[this.commandList.length] = sc;
            // kill
            sc = new TSOS.ShellCommand(this.shellKill, "kill", "<pid> - Terminates the specified process.");
            this.commandList[this.commandList.length] = sc;
            // killall
            sc = new TSOS.ShellCommand(this.shellKillAll, "killall", "- Terminates all active processes.");
            this.commandList[this.commandList.length] = sc;
            this.putPrompt();
        }
        putPrompt() {
            _StdOut.putText(this.promptStr);
        }
        handleInput(buffer) {
            _Kernel.krnTrace("Shell Command~" + buffer);
            var userCommand = this.parseInput(buffer);
            var cmd = userCommand.command;
            var args = userCommand.args;
            var index = 0;
            var found = false;
            var fn = undefined;
            while (!found &&
                index < this.commandList.length) {
                if (this.commandList[index].command === cmd) {
                    found = true;
                    fn =
                        this.commandList[index].func;
                }
                else {
                    ++index;
                }
            }
            if (found) {
                // Preserve quoted text for write and any alias of write.
                // Replace the typed alias with the original command name
                // so shellWrite can validate the complete command line.
                if (fn === this.shellWrite) {
                    args = [buffer.replace(/^\s*\S+/, "write")];
                }
                this.execute(fn, args);
            }
            else {
                if (this.curses.indexOf("[" +
                    TSOS.Utils.rot13(cmd) +
                    "]") >= 0) {
                    this.execute(this.shellCurse);
                }
                else if (this.apologies.indexOf("[" +
                    cmd +
                    "]") >= 0) {
                    this.execute(this.shellApology);
                }
                else {
                    this.execute(this.shellInvalidCommand);
                }
            }
        }
        execute(fn, args) {
            _StdOut.advanceLine();
            fn(args);
            if (_StdOut.currentXPosition > 0) {
                _StdOut.advanceLine();
            }
            // run and runall start execution asynchronously on clock pulses.
            // Do not print a prompt in front of the program's output.
            if ((fn === this.shellRun || fn === this.shellRunAll) &&
                _CPU != null && _CPU.isExecuting) {
                this.waitingForProcessPrompt = true;
                return;
            }
            this.putPrompt();
        }
        // Called by the kernel once the final process has stopped.
        completeProcessPrompt() {
            if (!this.waitingForProcessPrompt) {
                return;
            }
            this.waitingForProcessPrompt = false;
            if (_StdOut.currentXPosition > 0) {
                _StdOut.advanceLine();
            }
            this.putPrompt();
        }
        parseInput(buffer) {
            var retVal = new TSOS.UserCommand();
            buffer =
                TSOS.Utils.trim(buffer);
            buffer =
                buffer.toLowerCase();
            var tempList = buffer.split(" ");
            var cmd = tempList.shift();
            cmd =
                TSOS.Utils.trim(cmd);
            retVal.command =
                cmd;
            for (var i in tempList) {
                var arg = TSOS.Utils.trim(tempList[i]);
                if (arg != "") {
                    retVal.args[retVal.args.length] = tempList[i];
                }
            }
            return retVal;
        }
        shellInvalidCommand() {
            _StdOut.putText("Invalid Command. ");
            if (_SarcasticMode) {
                _StdOut.putText("Unbelievable. You, [subject name here],");
                _StdOut.advanceLine();
                _StdOut.putText("must be the pride of [subject hometown here].");
            }
            else {
                _StdOut.putText("Type 'help' for, well... help.");
            }
        }
        shellCurse() {
            _StdOut.putText("Oh, so that's how it's going to be, eh? Fine.");
            _StdOut.advanceLine();
            _StdOut.putText("Bitch.");
            _SarcasticMode = true;
        }
        shellApology() {
            if (_SarcasticMode) {
                _StdOut.putText("I think we can put our differences behind us.");
                _StdOut.advanceLine();
                _StdOut.putText("For science . . . You monster.");
                _SarcasticMode = false;
            }
            else {
                _StdOut.putText("For what?");
            }
        }
        shellVer(args) {
            _StdOut.putText("ClynchOS version 1.0");
        }
        shellDate(args) {
            _StdOut.putText(new Date().toString());
        }
        shellWhereAmI(args) {
            _StdOut.putText("Location: Marist University, Poughkeepsie, NY");
        }
        shellFortune(args) {
            var fortunes = [
                "ClynchOS says: trust the kernel.",
                "Have you tried turning it off and on again?",
                "CRITIAL SYSTEM FAILURE -- CODE: ID10T",
                "Your process is feeling lucky today."
            ];
            var index = Math.floor(Math.random() *
                fortunes.length);
            _StdOut.putText(fortunes[index]);
        }
        shellStatus(args) {
            if (args.length > 0) {
                _StatusMessage =
                    args.join(" ");
                var statusText = document.getElementById("statusText");
                if (statusText) {
                    statusText.innerHTML =
                        "Status: " +
                            _StatusMessage;
                }
                _StdOut.putText("Status set to: " +
                    _StatusMessage);
            }
            else {
                _StdOut.putText("Usage: status <message>");
            }
        }
        shellHelp(args) {
            _StdOut.putText("Commands:");
            for (var i in _OsShell.commandList) {
                _StdOut.advanceLine();
                _StdOut.putText("  " +
                    _OsShell.commandList[i].command +
                    " " +
                    _OsShell.commandList[i].description);
            }
        }
        shellShutdown(args) {
            _StdOut.putText("Shutting down...");
            _Kernel.krnShutdown();
        }
        shellCls(args) {
            _StdOut.clearScreen();
            _StdOut.resetXY();
        }
        shellMan(args) {
            if (args.length > 0) {
                var topic = args[0];
                switch (topic) {
                    case "help":
                        _StdOut.putText("Help displays a list of (hopefully) valid commands.");
                        break;
                    default:
                        _StdOut.putText("No manual entry for " +
                            args[0] +
                            ".");
                }
            }
            else {
                _StdOut.putText("Usage: man <topic>  Please supply a topic.");
            }
        }
        shellTrace(args) {
            if (args.length > 0) {
                var setting = args[0];
                switch (setting) {
                    case "on":
                        if (_Trace &&
                            _SarcasticMode) {
                            _StdOut.putText("Trace is already on, doofus.");
                        }
                        else {
                            _Trace = true;
                            _StdOut.putText("Trace ON");
                        }
                        break;
                    case "off":
                        _Trace = false;
                        _StdOut.putText("Trace OFF");
                        break;
                    default:
                        _StdOut.putText("Invalid arguement.  Usage: trace <on | off>.");
                }
            }
            else {
                _StdOut.putText("Usage: trace <on | off>");
            }
        }
        shellRot13(args) {
            if (args.length > 0) {
                _StdOut.putText(args.join(' ') +
                    " = '" +
                    TSOS.Utils.rot13(args.join(' ')) +
                    "'");
            }
            else {
                _StdOut.putText("Usage: rot13 <string>  Please supply a string.");
            }
        }
        shellPrompt(args) {
            if (args.length > 0) {
                _OsShell.promptStr =
                    args[0];
            }
            else {
                _StdOut.putText("Usage: prompt <string>  Please supply a string.");
            }
        }
        shellBSOD(args) {
            _Kernel.krnTrapError("Test BSOD triggered by user.");
        }
        shellLoad(args) {
            // An optional numeric priority controls non-preemptive
            // priority scheduling. Lower numbers run first.
            var priority = 10;
            if (args.length > 1 ||
                (args.length === 1 && !/^\d+$/.test(args[0]))) {
                _StdOut.putText("Usage: load [priority]");
                return;
            }
            if (args.length === 1) {
                priority = parseInt(args[0], 10);
                if (!isFinite(priority) || priority < 0) {
                    _StdOut.putText("Priority must be a non-negative integer.");
                    return;
                }
            }
            var input = document.getElementById("taProgramInput").value.trim();
            var validHex = /^[0-9a-fA-F\s]+$/;
            if (input.length === 0) {
                _StdOut.putText("No program entered.");
                return;
            }
            if (!validHex.test(input)) {
                _StdOut.putText("Invalid program. Only hexadecimal digits and spaces are allowed.");
                return;
            }
            var program = input.split(/\s+/);
            if (program.length > 256) {
                _StdOut.putText("Program is too large. Maximum size is 256 bytes.");
                return;
            }
            for (var i = 0; i < program.length; i++) {
                program[i] =
                    program[i].toUpperCase();
            }
            // First try to put the process into one of the three RAM partitions.
            var partition = _MemoryManager.loadProgram(program);
            var pid = _NextPID;
            var base = partition >= 0 ? _MemoryManager.getBase(partition) : 0;
            var limit = partition >= 0 ? _MemoryManager.getLimit(partition) : 255;
            var pcb = new TSOS.PCB(pid, "Resident", 0, "00", 0, 0, 0, 0, partition, base, limit);
            pcb.priority = priority;
            if (partition === -1) {
                // With RAM full, load straight to a hidden swap file.
                // The disk must be formatted first; failure is recoverable.
                if (_krnDiskDriver == null || !_krnDiskDriver.isReady() ||
                    !_krnDiskDriver.isFormatted()) {
                    _StdOut.putText("Memory is full. Format the disk to load more processes.");
                    return;
                }
                if (!(new TSOS.Swapper()).storeProgram(pcb, program)) {
                    _StdOut.putText("Memory is full and the disk could not store this program.");
                    return;
                }
            }
            // Only allocate a PID after the program has been stored.
            _NextPID++;
            _ResidentList.push(pcb);
            _CurrentPCB = pcb;
            TSOS.Control.updateMemoryDisplay();
            TSOS.Control.updatePCBDisplay();
            _StdOut.putText("Program loaded. PID: " + pid +
                (partition === -1 ? " Location: Disk" : " Partition: " + partition));
        }
        shellRun(args) {
            if (args.length < 1) {
                _StdOut.putText("Usage: run <pid>");
                return;
            }
            var pid = parseInt(args[0]);
            if (isNaN(pid)) {
                _StdOut.putText("Invalid PID.");
                return;
            }
            var pcb = null;
            for (var i = 0; i < _ResidentList.length; i++) {
                if (_ResidentList[i].pid === pid) {
                    pcb =
                        _ResidentList[i];
                    break;
                }
            }
            if (pcb == null) {
                _StdOut.putText("PID " +
                    pid +
                    " not found.");
                return;
            }
            if (pcb.state === "Terminated") {
                _StdOut.putText("PID " +
                    pid +
                    " is terminated.");
                return;
            }
            // Swap a disk-resident process in before running it.
            if (pcb.location === "Disk") {
                var swapper = new TSOS.Swapper();
                if (_MemoryManager.getFreePartition() === -1) {
                    var victim = null;
                    for (var v = 0; v < _ResidentList.length; v++) {
                        var other = _ResidentList[v];
                        if (other !== pcb && other.location === "Memory" &&
                            other.partition >= 0 && other.state !== "Terminated" &&
                            other.state !== "Running") {
                            victim = other;
                            break;
                        }
                    }
                    if (victim == null || !swapper.rollOut(victim)) {
                        _StdOut.putText("Cannot free memory for PID " + pid);
                        return;
                    }
                }
                if (!swapper.rollIn(pcb)) {
                    _StdOut.putText("Could not restore PID " + pid + " from disk.");
                    return;
                }
            }
            _CurrentPCB =
                pcb;
            _CPU.PC =
                _CurrentPCB.pc;
            _CPU.Acc =
                _CurrentPCB.acc;
            _CPU.Xreg =
                _CurrentPCB.xReg;
            _CPU.Yreg =
                _CurrentPCB.yReg;
            _CPU.Zflag =
                _CurrentPCB.zFlag;
            _CPU.IR =
                _CurrentPCB.ir;
            _CurrentPCB.state =
                "Running";
            TSOS.Control.updatePCBDisplay();
            _CPU.isExecuting =
                true;
            _StdOut.putText("Running PID " +
                pid);
        }
        shellRunAll(args) {
            if (_CPU.isExecuting) {
                _StdOut.putText("A process is already running.");
                return;
            }
            // Start with a fresh Ready Queue.
            _ReadyQueue =
                new TSOS.Queue();
            var readyCount = 0;
            // Add every runnable resident process.
            for (var i = 0; i < _ResidentList.length; i++) {
                var pcb = _ResidentList[i];
                if (pcb.state !== "Terminated") {
                    pcb.state =
                        "Ready";
                    _ReadyQueue.enqueue(pcb);
                    readyCount++;
                }
            }
            if (readyCount === 0) {
                _StdOut.putText("No runnable processes found.");
                return;
            }
            // Priority scheduling chooses the lowest numeric
            // priority first; FCFS and RR preserve arrival order.
            _CpuScheduler.orderReadyQueue();
            // Let the dispatcher prepare the first process.
            // This also handles disk-resident processes.
            _CurrentPCB = null;
            _Dispatcher.contextSwitch();
            if (!_CPU.isExecuting) {
                _StdOut.putText("Unable to start a process.");
                return;
            }
            _StdOut.putText("Running all processes.");
        }
        shellQuantum(args) {
            if (args.length < 1) {
                _StdOut.putText("Usage: q <int>");
                return;
            }
            var quantum = parseInt(args[0]);
            if (isNaN(quantum) ||
                quantum <= 0) {
                _StdOut.putText("Quantum must be a positive integer.");
                return;
            }
            _CpuScheduler.quantum =
                quantum;
            _CpuScheduler.resetCycleCount();
            _StdOut.putText("Quantum set to " +
                quantum);
        }
        shellGetSchedule(args) {
            if (args != null && args.length > 0) {
                _StdOut.putText("Usage: getSchedule");
                return;
            }
            if (_CpuScheduler == null) {
                _StdOut.putText("CPU scheduler is unavailable.");
                return;
            }
            var algorithm = _CpuScheduler.getSchedulingAlgorithm();
            var name = algorithm === "rr" ? "Round Robin" :
                algorithm === "fcfs" ? "First-Come First-Served" :
                    algorithm === "priority" ? "Non-Preemptive Priority" :
                        algorithm;
            _StdOut.putText("Current scheduling algorithm: " + name + " (" + algorithm + ")");
        }
        shellSetSchedule(args) {
            if (args == null || args.length !== 1) {
                _StdOut.putText("Usage: setSchedule <rr | fcfs | priority>");
                return;
            }
            if (_CpuScheduler == null) {
                _StdOut.putText("CPU scheduler is unavailable.");
                return;
            }
            if (_CPU != null && _CPU.isExecuting) {
                _StdOut.putText("Cannot change scheduling while a process is running.");
                return;
            }
            var algorithm = args[0].toLowerCase();
            if (!_CpuScheduler.setSchedulingAlgorithm(algorithm)) {
                _StdOut.putText("Invalid scheduler. Use rr, fcfs, or priority.");
                return;
            }
            _StdOut.putText("Scheduling algorithm set to " + algorithm.toUpperCase() + ".");
        }
        shellPs(args) {
            if (_ResidentList.length === 0) {
                _StdOut.putText("No processes found.");
                return;
            }
            for (var i = 0; i < _ResidentList.length; i++) {
                var pcb = _ResidentList[i];
                _StdOut.putText("PID: " +
                    pcb.pid +
                    " State: " +
                    pcb.state);
                if (i <
                    _ResidentList.length - 1) {
                    _StdOut.advanceLine();
                }
            }
        }
        shellClearMem(args) {
            if (_CPU.isExecuting) {
                _StdOut.putText("Cannot clear memory while a process is running.");
                return;
            }
            // Clear swap files as well as physical RAM.
            var swapper = new TSOS.Swapper();
            for (var i = 0; i < _ResidentList.length; i++) {
                swapper.removeSwapFile(_ResidentList[i]);
            }
            _MemoryManager.clearMemory();
            _ResidentList = [];
            _ReadyQueue =
                new TSOS.Queue();
            _CurrentPCB = null;
            TSOS.Control.updateMemoryDisplay();
            _StdOut.putText("Memory cleared.");
        }
        shellFormat(args) {
            if (_CPU.isExecuting) {
                _StdOut.putText("Cannot format disk while a process is running.");
                return;
            }
            // Formatting would destroy live process swap images.
            for (var f = 0; f < _ResidentList.length; f++) {
                if (_ResidentList[f].location === "Disk" &&
                    _ResidentList[f].state !== "Terminated") {
                    _StdOut.putText("Cannot format while a process is stored on disk. Use clearmem or kill it first.");
                    return;
                }
            }
            if (args == null) {
                args = [];
            }
            if (args.length > 1 ||
                (args.length === 1 && args[0] !== "-quick")) {
                _StdOut.putText("Usage: format [-quick]");
                return;
            }
            if (_krnDiskDriver == null || !_krnDiskDriver.isReady()) {
                _StdOut.putText("Disk driver is unavailable.");
                return;
            }
            if (args.length === 1) {
                if (!_krnDiskDriver.isFormatted()) {
                    _StdOut.putText("Disk is not formatted. Run format first.");
                    return;
                }
                if (_krnDiskDriver.quickFormat()) {
                    _StdOut.putText("Disk quick formatted successfully.");
                }
                else {
                    _StdOut.putText("Disk quick formatting failed.");
                }
            }
            else {
                if (_krnDiskDriver.format()) {
                    _StdOut.putText("Disk formatted successfully.");
                }
                else {
                    _StdOut.putText("Disk formatting failed.");
                }
            }
        }
        shellCreate(args) {
            if (args == null || args.length !== 1) {
                _StdOut.putText("Usage: create <filename>");
                return;
            }
            if (_krnDiskDriver == null) {
                _StdOut.putText("Disk driver is unavailable.");
                return;
            }
            var filename = args[0];
            var result = _krnDiskDriver.createFile(filename);
            switch (result) {
                case "created":
                    _StdOut.putText("File created: " + filename);
                    break;
                case "unformatted":
                    _StdOut.putText("Disk is not formatted. Run format first.");
                    break;
                case "invalid-name":
                    _StdOut.putText("Invalid filename. Use 1-24 letters, numbers, periods, underscores, or hyphens.");
                    break;
                case "duplicate":
                    _StdOut.putText("File already exists: " + filename);
                    break;
                case "directory-full":
                    _StdOut.putText("Directory is full.");
                    break;
                case "driver-unavailable":
                    _StdOut.putText("Disk driver is unavailable.");
                    break;
                default:
                    _StdOut.putText("File creation failed due to a disk error.");
                    break;
            }
        }
        shellRead(args) {
            if (args == null || args.length !== 1) {
                _StdOut.putText("Usage: read <filename>");
                return;
            }
            if (_krnDiskDriver == null) {
                _StdOut.putText("Disk driver is unavailable.");
                return;
            }
            var filename = args[0];
            var result = _krnDiskDriver.readFile(filename);
            switch (result.status) {
                case "success":
                    _StdOut.putText(result.content.length > 0 ? result.content : "(empty file)");
                    break;
                case "not-found":
                    _StdOut.putText("File not found: " + filename);
                    break;
                case "unformatted":
                    _StdOut.putText("Disk is not formatted. Run format first.");
                    break;
                case "driver-unavailable":
                    _StdOut.putText("Disk driver is unavailable.");
                    break;
                default:
                    _StdOut.putText("File read failed due to a disk error.");
                    break;
            }
        }
        shellWrite(args) {
            var input = args != null && args.length > 0 ? args[0] : "";
            var match = /^\s*write\s+([^\s"]+)\s+"([^"\r\n]*)"\s*$/i.exec(input);
            if (match === null) {
                _StdOut.putText('Usage: write <filename> "data"');
                return;
            }
            if (_krnDiskDriver == null) {
                _StdOut.putText("Disk driver is unavailable.");
                return;
            }
            var filename = match[1];
            var data = match[2];
            var result = _krnDiskDriver.writeFile(filename, data);
            switch (result) {
                case "written":
                    _StdOut.putText("File written: " + filename);
                    break;
                case "not-found":
                    _StdOut.putText("File not found: " + filename);
                    break;
                case "unformatted":
                    _StdOut.putText("Disk is not formatted. Run format first.");
                    break;
                case "disk-full":
                    _StdOut.putText("Not enough free disk space.");
                    break;
                case "invalid-data":
                    _StdOut.putText("Only ASCII text is supported for now.");
                    break;
                case "driver-unavailable":
                    _StdOut.putText("Disk driver is unavailable.");
                    break;
                default:
                    _StdOut.putText("File write failed due to a disk error.");
                    break;
            }
        }
        shellDelete(args) {
            if (args == null || args.length !== 1) {
                _StdOut.putText("Usage: delete <filename>");
                return;
            }
            if (_krnDiskDriver == null) {
                _StdOut.putText("Disk driver is unavailable.");
                return;
            }
            var filename = args[0];
            var result = _krnDiskDriver.deleteFile(filename);
            switch (result) {
                case "deleted":
                    _StdOut.putText("File deleted: " + filename);
                    break;
                case "not-found":
                    _StdOut.putText("File not found: " + filename);
                    break;
                case "unformatted":
                    _StdOut.putText("Disk is not formatted. Run format first.");
                    break;
                case "driver-unavailable":
                    _StdOut.putText("Disk driver is unavailable.");
                    break;
                default:
                    _StdOut.putText("File deletion failed due to a disk error.");
                    break;
            }
        }
        shellLs(args) {
            if (args == null) {
                args = [];
            }
            if (args.length > 1 ||
                (args.length === 1 && args[0] !== "-a")) {
                _StdOut.putText("Usage: ls [-a]");
                return;
            }
            if (_krnDiskDriver == null) {
                _StdOut.putText("Disk driver is unavailable.");
                return;
            }
            var showAll = args.length === 1;
            var result = _krnDiskDriver.listFiles(showAll);
            switch (result.status) {
                case "unformatted":
                    _StdOut.putText("Disk is not formatted. Run format first.");
                    return;
                case "driver-unavailable":
                    _StdOut.putText("Disk driver is unavailable.");
                    return;
                case "success":
                    break;
                default:
                    _StdOut.putText("File listing failed due to a disk error.");
                    return;
            }
            if (result.files.length === 0) {
                _StdOut.putText("No files found.");
                return;
            }
            for (var i = 0; i < result.files.length; i++) {
                var file = result.files[i];
                var line = file.name;
                if (showAll) {
                    line += " | " + file.size + " bytes" +
                        " | Created: " + file.created.toLocaleString();
                }
                _StdOut.putText(line);
                if (i < result.files.length - 1) {
                    _StdOut.advanceLine();
                }
            }
        }
        shellCopy(args) {
            if (args == null || args.length !== 2) {
                _StdOut.putText("Usage: copy <source> <destination>");
                return;
            }
            if (_krnDiskDriver == null) {
                _StdOut.putText("Disk driver is unavailable.");
                return;
            }
            var result = _krnDiskDriver.copyFile(args[0], args[1]);
            switch (result) {
                case "copied":
                    _StdOut.putText("File copied: " + args[0] + " to " + args[1]);
                    break;
                case "not-found":
                    _StdOut.putText("File not found: " + args[0]);
                    break;
                case "duplicate":
                    _StdOut.putText("File already exists: " + args[1]);
                    break;
                case "invalid-name":
                    _StdOut.putText("Invalid destination filename.");
                    break;
                case "directory-full":
                    _StdOut.putText("Directory is full.");
                    break;
                case "disk-full":
                    _StdOut.putText("Not enough free disk space.");
                    break;
                case "unformatted":
                    _StdOut.putText("Disk is not formatted. Run format first.");
                    break;
                case "driver-unavailable":
                    _StdOut.putText("Disk driver is unavailable.");
                    break;
                default:
                    _StdOut.putText("File copy failed due to a disk error.");
                    break;
            }
        }
        shellLink(args) {
            if (args == null || args.length !== 2) {
                _StdOut.putText("Usage: link <file1> <file2>");
                return;
            }
            if (_krnDiskDriver == null) {
                _StdOut.putText("Disk driver is unavailable.");
                return;
            }
            var result = _krnDiskDriver.linkFile(args[0], args[1]);
            switch (result) {
                case "linked":
                    _StdOut.putText("File linked: " + args[0] + " to " + args[1]);
                    break;
                case "not-found":
                    _StdOut.putText("File not found: " + args[0]);
                    break;
                case "duplicate":
                    _StdOut.putText("File already exists: " + args[1]);
                    break;
                case "invalid-name":
                    _StdOut.putText("Invalid destination filename.");
                    break;
                case "directory-full":
                    _StdOut.putText("Directory is full.");
                    break;
                case "disk-full":
                    _StdOut.putText("Not enough free disk space.");
                    break;
                case "unformatted":
                    _StdOut.putText("Disk is not formatted. Run format first.");
                    break;
                case "driver-unavailable":
                    _StdOut.putText("Disk driver is unavailable.");
                    break;
                default:
                    _StdOut.putText("Hard link failed due to a disk error.");
                    break;
            }
        }
        shellRename(args) {
            if (args == null || args.length !== 2) {
                _StdOut.putText("Usage: rename <current> <new>");
                return;
            }
            if (_krnDiskDriver == null) {
                _StdOut.putText("Disk driver is unavailable.");
                return;
            }
            var result = _krnDiskDriver.renameFile(args[0], args[1]);
            switch (result) {
                case "renamed":
                    _StdOut.putText("File renamed: " + args[0] + " to " + args[1]);
                    break;
                case "not-found":
                    _StdOut.putText("File not found: " + args[0]);
                    break;
                case "duplicate":
                    _StdOut.putText("File already exists: " + args[1]);
                    break;
                case "invalid-name":
                    _StdOut.putText("Invalid destination filename.");
                    break;
                case "unformatted":
                    _StdOut.putText("Disk is not formatted. Run format first.");
                    break;
                case "driver-unavailable":
                    _StdOut.putText("Disk driver is unavailable.");
                    break;
                default:
                    _StdOut.putText("File rename failed due to a disk error.");
                    break;
            }
        }
        shellAlias(args) {
            if (args == null || args.length !== 2) {
                _StdOut.putText("Usage: alias <command1> <command2>");
                return;
            }
            var original = args[0].toLowerCase();
            var alias = args[1].toLowerCase();
            if (!/^[a-z][a-z0-9_-]*$/.test(alias)) {
                _StdOut.putText("Invalid alias name.");
                return;
            }
            var source = null;
            for (var i = 0; i < _OsShell.commandList.length; i++) {
                var command = _OsShell.commandList[i];
                if (command.command === alias) {
                    _StdOut.putText("Command already exists: " + alias);
                    return;
                }
                if (command.command === original) {
                    source = command;
                }
            }
            if (source == null) {
                _StdOut.putText("Command not found: " + original);
                return;
            }
            _OsShell.commandList.push(new TSOS.ShellCommand(source.func, alias, "- Alias for " + original + "."));
            _StdOut.putText("Alias created: " + alias + " -> " + original);
        }
        shellRecover(args) {
            if (args == null || args.length !== 1) {
                _StdOut.putText("Usage: recover <filename>");
                return;
            }
            if (_krnDiskDriver == null) {
                _StdOut.putText("Disk driver is unavailable.");
                return;
            }
            var result = _krnDiskDriver.recoverFile(args[0]);
            switch (result) {
                case "recovered":
                    _StdOut.putText("File recovered: " + args[0]);
                    break;
                case "not-recoverable":
                    _StdOut.putText("File cannot be recovered: " + args[0]);
                    break;
                case "duplicate":
                    _StdOut.putText("File already exists: " + args[0]);
                    break;
                case "invalid-name":
                    _StdOut.putText("Invalid filename.");
                    break;
                case "unformatted":
                    _StdOut.putText("Disk is not formatted. Run format first.");
                    break;
                default:
                    _StdOut.putText("File recovery failed due to a disk error.");
                    break;
            }
        }
        shellChkdsk(args) {
            if (args != null && args.length > 0) {
                _StdOut.putText("Usage: chkdsk");
                return;
            }
            if (_CPU.isExecuting) {
                _StdOut.putText("Cannot check disk while a process is running.");
                return;
            }
            var result = _krnDiskDriver != null
                ? _krnDiskDriver.checkDisk()
                : { status: "driver-unavailable", reclaimed: 0 };
            if (result.status === "success") {
                _StdOut.putText("Disk check complete. Orphaned blocks reclaimed: " +
                    result.reclaimed);
            }
            else {
                _StdOut.putText("Disk check failed: " + result.status);
            }
        }
        shellDefrag(args) {
            if (args != null && args.length > 0) {
                _StdOut.putText("Usage: defrag");
                return;
            }
            if (_CPU.isExecuting) {
                _StdOut.putText("Cannot defragment while a process is running.");
                return;
            }
            var result = _krnDiskDriver != null
                ? _krnDiskDriver.defragment()
                : { status: "driver-unavailable", moved: 0 };
            if (result.status === "success") {
                _StdOut.putText("Defragmentation complete. File chains relocated: " +
                    result.moved);
            }
            else {
                _StdOut.putText("Defragmentation failed: " + result.status);
            }
        }
        shellKill(args) {
            if (args.length < 1) {
                _StdOut.putText("Usage: kill <pid>");
                return;
            }
            var pid = parseInt(args[0]);
            if (isNaN(pid)) {
                _StdOut.putText("Invalid PID.");
                return;
            }
            var pcb = null;
            for (var i = 0; i < _ResidentList.length; i++) {
                if (_ResidentList[i].pid === pid) {
                    pcb =
                        _ResidentList[i];
                    break;
                }
            }
            if (pcb == null) {
                _StdOut.putText("PID " +
                    pid +
                    " not found.");
                return;
            }
            if (pcb.state === "Terminated") {
                _StdOut.putText("PID " +
                    pid +
                    " is already terminated.");
                return;
            }
            if (_CurrentPCB != null &&
                _CurrentPCB.pid === pid &&
                _CPU.isExecuting) {
                _CPU.isExecuting =
                    false;
            }
            pcb.state =
                "Terminated";
            (new TSOS.Swapper()).removeSwapFile(pcb);
            if (pcb.location === "Memory" && pcb.partition >= 0) {
                _MemoryManager.clearPartition(pcb.partition);
            }
            pcb.location = "None";
            pcb.partition = -1;
            TSOS.Control.updateMemoryDisplay();
            if (_CurrentPCB != null &&
                _CurrentPCB.pid === pid) {
                TSOS.Control.updatePCBDisplay();
            }
            _StdOut.putText("PID " +
                pid +
                " terminated.");
        }
        shellKillAll(args) {
            if (_ResidentList.length === 0) {
                _StdOut.putText("No processes found.");
                return;
            }
            _CPU.isExecuting =
                false;
            // Empty the Ready Queue.
            _ReadyQueue =
                new TSOS.Queue();
            var killedAny = false;
            for (var i = 0; i < _ResidentList.length; i++) {
                var pcb = _ResidentList[i];
                if (pcb.state !== "Terminated") {
                    pcb.state =
                        "Terminated";
                    (new TSOS.Swapper()).removeSwapFile(pcb);
                    if (pcb.location === "Memory" && pcb.partition >= 0) {
                        _MemoryManager.clearPartition(pcb.partition);
                    }
                    pcb.location = "None";
                    pcb.partition = -1;
                    killedAny =
                        true;
                }
            }
            TSOS.Control.updateMemoryDisplay();
            if (_CurrentPCB != null) {
                TSOS.Control.updatePCBDisplay();
            }
            if (killedAny) {
                _StdOut.putText("All processes terminated.");
            }
            else {
                _StdOut.putText("All processes are already terminated.");
            }
        }
    }
    TSOS.Shell = Shell;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=shell.js.map