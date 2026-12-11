/* ------------
     Control.ts

     Routines for the hardware simulation, NOT for our client OS itself.
     These are static because we are never going to instantiate them, because they represent the hardware.
     In this manner, it's A LITTLE BIT like a hypervisor, in that the Document environment inside a browser
     is the "bare metal" (so to speak) for which we write code that hosts our client OS.
     But that analogy only goes so far, and the lines are blurred, because we are using TypeScript/JavaScript
     in both the host and client environments.

     This (and other host/simulation scripts) is the only place that we should see "web" code, such as
     DOM manipulation and event handling, and so on.  (Index.html is -- obviously -- the only place for markup.)

     This code references page numbers in the text book:
     Operating System Concepts 8th edition by Silberschatz, Galvin, and Gagne.  ISBN 978-0-470-12872-5
     ------------ */

//
// Control Services
//
module TSOS {

    export class Control {

        public static hostInit(): void {
            // This is called from index.html's onLoad event via the onDocumentLoad function pointer.

            // Get a global reference to the canvas.
            _Canvas = <HTMLCanvasElement>document.getElementById('display');

            // Get a global reference to the drawing context.
            _DrawingContext = _Canvas.getContext("2d");

            // Enable the added-in canvas text functions.
            CanvasTextFunctions.enable(_DrawingContext);

            // Clear the log text box.
            (<HTMLInputElement>document.getElementById("taHostLog")).value = "";

            // Set focus on the start button.
            (<HTMLInputElement>document.getElementById("btnStartOS")).focus();

            // Check for our testing and enrichment core.
            if (typeof Glados === "function") {
                _GLaDOS = new Glados();
                _GLaDOS.init();
            }

            // Update the taskbar date and time every second.
            setInterval(function () {
                var dateTime = document.getElementById("dateTime");

                if (dateTime) {
                    dateTime.innerHTML = new Date().toLocaleString();
                }
            }, 1000);
        }

        public static hostLog(msg: string, source: string = "?"): void {
            // Note the OS CLOCK.
            var clock: number = _OSclock;

            // Note the REAL clock in milliseconds since January 1, 1970.
            var now: number = new Date().getTime();

            // Build the log string.
            var str: string =
                "({ clock:" +
                clock +
                ", source:" +
                source +
                ", msg:" +
                msg +
                ", now:" +
                now +
                " })" +
                "\n";

            // Update the log console.
            var taLog = <HTMLInputElement>document.getElementById("taHostLog");
            taLog.value = str + taLog.value;
        }

        public static updateCPUDisplay(): void {

            var pc = document.getElementById("cpuPC");
            var ir = document.getElementById("cpuIR");
            var acc = document.getElementById("cpuAcc");
            var x = document.getElementById("cpuX");
            var y = document.getElementById("cpuY");
            var z = document.getElementById("cpuZ");

            if (pc) {
                pc.innerHTML = _CPU.PC.toString();
            }

            if (ir) {
                ir.innerHTML = _CPU.IR;
            }

            if (acc) {
                acc.innerHTML = _CPU.Acc.toString();
            }

            if (x) {
                x.innerHTML = _CPU.Xreg.toString();
            }

            if (y) {
                y.innerHTML = _CPU.Yreg.toString();
            }

            if (z) {
                z.innerHTML = _CPU.Zflag.toString();
            }
        }

        public static updatePCBDisplay(): void {

            if (_CurrentPCB == null) {
                Control.updateProcessQueueDisplay();
                return;
            }

            var pid = document.getElementById("pcbPID");
            var state = document.getElementById("pcbState");
            var pc = document.getElementById("pcbPC");
            var ir = document.getElementById("pcbIR");
            var acc = document.getElementById("pcbAcc");
            var x = document.getElementById("pcbX");
            var y = document.getElementById("pcbY");
            var z = document.getElementById("pcbZ");

            if (pid) {
                pid.innerHTML = _CurrentPCB.pid.toString();
            }

            if (state) {
                state.innerHTML = _CurrentPCB.state;
            }

            if (pc) {
                pc.innerHTML = _CurrentPCB.pc.toString();
            }

            if (ir) {
                ir.innerHTML = _CurrentPCB.ir;
            }

            if (acc) {
                acc.innerHTML = _CurrentPCB.acc.toString();
            }

            if (x) {
                x.innerHTML = _CurrentPCB.xReg.toString();
            }

            if (y) {
                y.innerHTML = _CurrentPCB.yReg.toString();
            }

            if (z) {
                z.innerHTML = _CurrentPCB.zFlag.toString();
            }

            Control.updateProcessQueueDisplay();
        }

        public static updateProcessQueueDisplay(): void {

            var processQueueBody =
                document.getElementById("processQueueBody");

            if (!processQueueBody) {
                return;
            }

            // Add the Priority header once, immediately after PID.
            // This keeps the existing index.html table compatible.
            var table = processQueueBody.parentElement;
            var headerRow = table ? table.querySelector("thead tr") : null;

            if (!headerRow && table) {
                headerRow = table.querySelector("tr");
            }

            if (headerRow && !headerRow.querySelector("[data-priority-column]")) {
                var priorityHeader = document.createElement("th");
                priorityHeader.textContent = "Priority";
                priorityHeader.setAttribute("data-priority-column", "true");

                var firstHeader = headerRow.querySelector("th");
                if (firstHeader) {
                    firstHeader.parentNode.insertBefore(
                        priorityHeader,
                        firstHeader.nextSibling
                    );
                }
            }

            if (headerRow && !headerRow.querySelector("[data-location-column]")) {
                var locationHeader = document.createElement("th");
                locationHeader.textContent = "Location";
                locationHeader.setAttribute("data-location-column", "true");
                var existingPriorityHeader = headerRow.querySelector("[data-priority-column]");
                if (existingPriorityHeader) {
                    existingPriorityHeader.parentNode.insertBefore(locationHeader, existingPriorityHeader.nextSibling);
                }
            }

            // Show quantum progress for Round Robin scheduling.
            if (headerRow && !headerRow.querySelector("[data-quantum-column]")) {
                var quantumHeader = document.createElement("th");
                quantumHeader.textContent = "Current Quantum";
                quantumHeader.setAttribute("data-quantum-column", "true");
                var locationColumn = headerRow.querySelector("[data-location-column]");
                if (locationColumn) {
                    locationColumn.parentNode.insertBefore(quantumHeader, locationColumn.nextSibling);
                } else {
                    headerRow.appendChild(quantumHeader);
                }
            }

            var output = "";

            for (var i = 0; i < _ResidentList.length; i++) {

                var pcb = _ResidentList[i];
                var currentQuantum = "N/A";
                if (_CpuScheduler != null &&
                    _CpuScheduler.getSchedulingAlgorithm() === "rr" &&
                    pcb.state !== "Terminated") {
                    currentQuantum = pcb.state === "Running"
                        ? _CpuScheduler.cycleCount + "/" + _CpuScheduler.quantum
                        : "0/" + _CpuScheduler.quantum;
                }

                output +=
                    "<tr>" +
                    "<td>" + pcb.pid + "</td>" +
                    "<td>" + pcb.priority + "</td>" +
                    "<td>" + pcb.location + "</td>" +
                    "<td>" + currentQuantum + "</td>" +
                    "<td>" + pcb.state + "</td>" +
                    "<td>" + pcb.pc + "</td>" +
                    "<td>" + pcb.ir + "</td>" +
                    "<td>" + pcb.acc + "</td>" +
                    "<td>" + pcb.xReg + "</td>" +
                    "<td>" + pcb.yReg + "</td>" +
                    "<td>" + pcb.zFlag + "</td>" +
                    "<td>" + pcb.partition + "</td>" +
                    "<td>" + pcb.base + "</td>" +
                    "<td>" + pcb.limit + "</td>" +
                    "<td>" + pcb.turnaroundTime + "</td>" +
                    "<td>" + pcb.waitTime + "</td>" +
                    "</tr>";
            }

            processQueueBody.innerHTML = output;
        }

        public static updateMemoryDisplay(): void {

            var memoryTable = document.getElementById("memoryTable");

            if (!memoryTable || !_Memory) {
                return;
            }

            var output = "";

            for (var i = 0; i < 768; i += 8) {

                var address = i
                    .toString(16)
                    .toUpperCase();

                while (address.length < 3) {
                    address = "0" + address;
                }

                output += "0x" + address + ": ";

                for (var j = 0; j < 8; j++) {
                    output += _Memory.memory[i + j] + " ";
                }

                output += "<br>";
            }

            memoryTable.innerHTML = output;

            Control.updateProcessQueueDisplay();
        }

        //
        // Host Events
        //
        public static hostBtnStartOS_click(btn): void {
            // Disable the start button.
            btn.disabled = true;

            // Enable Halt and Reset.
            (<HTMLButtonElement>document.getElementById("btnHaltOS")).disabled = false;
            (<HTMLButtonElement>document.getElementById("btnReset")).disabled = false;

            // Enable the Single Step button.
            (<HTMLButtonElement>document.getElementById("btnSingleStep")).disabled = false;

            // Keep the Step button disabled until single-step mode is turned on.
            (<HTMLButtonElement>document.getElementById("btnStep")).disabled = true;

            // Set focus on the OS console display.
            document.getElementById("display").focus();

            // Create and initialize the CPU.
            _CPU = new Cpu();
            _CPU.init();

            // Update the CPU display.
            Control.updateCPUDisplay();

            // Update the PCB display if one exists.
            Control.updatePCBDisplay();

            // Set the host clock pulse.
            _hardwareClockID = setInterval(
                Devices.hostClockPulse,
                CPU_CLOCK_INTERVAL
            );

            // Call the OS Kernel Bootstrap routine.
            _Kernel = new Kernel();
            _Kernel.krnBootstrap();

            // Show initialized memory.
            Control.updateMemoryDisplay();

            // Show initialized process queue.
            Control.updateProcessQueueDisplay();
        }

        public static hostBtnHaltOS_click(btn): void {
            Control.hostLog("Emergency halt", "host");
            Control.hostLog("Attempting Kernel shutdown.", "host");

            // Call the OS shutdown routine.
            _Kernel.krnShutdown();

            // Stop the interval that's simulating our clock pulse.
            clearInterval(_hardwareClockID);
        }

        public static hostBtnReset_click(btn): void {
            // Reload the document.
            location.reload();
        }

        public static hostBtnSingleStep_click(btn): void {

            _SingleStep = !_SingleStep;

            var stepButton =
                <HTMLButtonElement>document.getElementById("btnStep");

            if (_SingleStep) {

                btn.value = "Single Step: ON";
                stepButton.disabled = false;

                // Make sure an old step request does not carry over.
                _NextStep = false;

            } else {

                btn.value = "Single Step";
                stepButton.disabled = true;

                // Resume normal execution.
                _NextStep = false;
            }

            // Return focus to the console.
            document.getElementById("display").focus();
        }

        public static hostBtnStep_click(btn): void {

            if (_SingleStep && _CPU.isExecuting) {
                // Allow exactly one CPU cycle on the next clock pulse.
                _NextStep = true;
            }

            // Return focus to the console.
            document.getElementById("display").focus();
        }
    }
}