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

            // Get a global reference to the canvas.  TODO: Should we move this stuff into a Display Device Driver?
            _Canvas = <HTMLCanvasElement>document.getElementById('display');

            // Get a global reference to the drawing context.
            _DrawingContext = _Canvas.getContext("2d");

            // Enable the added-in canvas text functions (see canvastext.ts for provenance and details).
            CanvasTextFunctions.enable(_DrawingContext);

            // Clear the log text box.
            // Use the TypeScript cast to HTMLInputElement
            (<HTMLInputElement>document.getElementById("taHostLog")).value = "";

            // Set focus on the start button.
            // Use the TypeScript cast to HTMLInputElement
            (<HTMLInputElement>document.getElementById("btnStartOS")).focus();

            // Check for our testing and enrichment core, which
            // may be referenced here (from index.html) as function Glados().
            if (typeof Glados === "function") {
                // function Glados() is here, so instantiate Her into
                // the global (and properly capitalized) _GLaDOS variable.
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

            // TODO in the future: Optionally update a log database or some streaming service.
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
        }

        //
        // Host Events
        //
        public static hostBtnStartOS_click(btn): void {
            // Disable the (passed-in) start button...
            btn.disabled = true;

            // .. enable the Halt and Reset buttons ...
            (<HTMLButtonElement>document.getElementById("btnHaltOS")).disabled = false;
            (<HTMLButtonElement>document.getElementById("btnReset")).disabled = false;

            // .. set focus on the OS console display ...
            document.getElementById("display").focus();

            // ... Create and initialize the CPU (because it's part of the hardware)  ...
            _CPU = new Cpu();
            _CPU.init();

            // Update the CPU display with the initialized values.
            Control.updateCPUDisplay();

            // Update the PCB display if a PCB exists.
            Control.updatePCBDisplay();

            // ... then set the host clock pulse ...
            _hardwareClockID = setInterval(
                Devices.hostClockPulse,
                CPU_CLOCK_INTERVAL
            );

            // .. and call the OS Kernel Bootstrap routine.
            _Kernel = new Kernel();
            _Kernel.krnBootstrap();
        }

        public static hostBtnHaltOS_click(btn): void {
            Control.hostLog("Emergency halt", "host");
            Control.hostLog("Attempting Kernel shutdown.", "host");

            // Call the OS shutdown routine.
            _Kernel.krnShutdown();

            // Stop the interval that's simulating our clock pulse.
            clearInterval(_hardwareClockID);

            // TODO: Is there anything else we need to do here?
        }

        public static hostBtnReset_click(btn): void {
            // The easiest and most thorough way to do this is to reload (not refresh) the document.
            location.reload();
        }
    }
}