/* ------------
     Kernel.ts

     Routines for the Operating System, NOT the host.

     This code references page numbers in the text book:
     Operating System Concepts 8th edition by Silberschatz, Galvin, and Gagne.  ISBN 978-0-470-12872-5
     ------------ */
var TSOS;
(function (TSOS) {
    class Kernel {
        //
        // OS Startup and Shutdown Routines
        //
        krnBootstrap() {
            TSOS.Control.hostLog("bootstrap", "host");
            // Initialize our global queues.
            _KernelInterruptQueue =
                new TSOS.Queue();
            _KernelBuffers =
                new Array();
            _KernelInputQueue =
                new TSOS.Queue();
            // MEMORY IS BELOW ------
            // Initialize memory.
            _Memory =
                new TSOS.Memory();
            _Memory.init();
            // Initialize memory accessor.
            _MemoryAccessor =
                new TSOS.MemoryAccessor();
            // Initialize memory manager.
            _MemoryManager =
                new TSOS.MemoryManager();
            // Initialize disk hardware.
            _Disk = new TSOS.Disk();
            _Disk.init();
            // Initialize CPU scheduler.
            _CpuScheduler =
                new TSOS.CpuScheduler();
            // Initialize dispatcher.
            _Dispatcher =
                new TSOS.Dispatcher();
            // Initialize the console.
            _Console =
                new TSOS.Console();
            _Console.init();
            // Initialize standard input and output
            // to the Console.
            _StdIn =
                _Console;
            _StdOut =
                _Console;
            // Load the Keyboard Device Driver.
            this.krnTrace("Loading the keyboard device driver.");
            // Load the Disk System Device Driver.
            this.krnTrace("Loading the disk device driver.");
            _krnDiskDriver = new TSOS.DeviceDriverDisk();
            _krnDiskDriver.driverEntry();
            this.krnTrace(_krnDiskDriver.status);
            _krnKeyboardDriver =
                new TSOS.DeviceDriverKeyboard();
            _krnKeyboardDriver.driverEntry();
            this.krnTrace(_krnKeyboardDriver.status);
            //
            // ... more?
            //
            // Enable the OS Interrupts.
            this.krnTrace("Enabling the interrupts.");
            this.krnEnableInterrupts();
            // Launch the shell.
            this.krnTrace("Creating and Launching the shell.");
            _OsShell =
                new TSOS.Shell();
            _OsShell.init();
            // Finally, initiate student testing protocol.
            if (_GLaDOS) {
                _GLaDOS.afterStartup();
            }
        }
        krnShutdown() {
            this.krnTrace("begin shutdown OS");
            // TODO: Check for running processes.
            // If there are some, alert and stop. Else...
            // Disable the Interrupts.
            this.krnTrace("Disabling the interrupts.");
            this.krnDisableInterrupts();
            //
            // Unload the Device Drivers?
            // More?
            //
            this.krnTrace("end shutdown OS");
        }
        updateProcessTimes() {
            for (var i = 0; i < _ResidentList.length; i++) {
                var pcb = _ResidentList[i];
                if (pcb.state === "Ready" || pcb.state === "Running") {
                    pcb.turnaroundTime++;
                }
                if (pcb.state === "Ready") {
                    pcb.waitTime++;
                }
            }
        }
        krnOnCPUClockPulse() {
            /*
               This gets called from the host hardware simulation
               every time there is a hardware clock pulse.

               This is NOT the same as a TIMER, which causes an
               interrupt and is handled like other interrupts.

               The hardware clock pulse tells the kernel to check
               for interrupts and, if the CPU is executing,
               perform one CPU cycle.
            */
            // Count active scheduling ticks, not paused single-step ticks.
            if (!_SingleStep || _NextStep) {
                if (_CPU.isExecuting ||
                    (_ReadyQueue != null && _ReadyQueue.getSize() > 0)) {
                    this.updateProcessTimes();
                }
            }
            // Check for an interrupt first.
            if (_KernelInterruptQueue.getSize() > 0) {
                // Process the first interrupt
                // on the interrupt queue.
                var interrupt = _KernelInterruptQueue.dequeue();
                this.krnInterruptHandler(interrupt.irq, interrupt.params);
            }
            else if (_CPU.isExecuting) {
                // Normal execution mode.
                if (!_SingleStep) {
                    // Execute one complete CPU instruction.
                    _CPU.cycle();
                    // If the process terminated during
                    // the instruction, run the next process.
                    if (!_CPU.isExecuting) {
                        if (_CpuScheduler != null) {
                            _CpuScheduler.resetCycleCount();
                        }
                        if (_ReadyQueue != null &&
                            _ReadyQueue.getSize() > 0) {
                            _KernelInterruptQueue.enqueue(new TSOS.Interrupt(CONTEXT_SWITCH_IRQ, []));
                        }
                    }
                    else if (_CpuScheduler != null) {
                        // Count the completed CPU cycle.
                        _CpuScheduler.incrementCycleCount();
                        // If the quantum has expired,
                        // request a software context switch.
                        if (_CpuScheduler.shouldContextSwitch()) {
                            this.krnTrace("Quantum expired for PID " +
                                (_CurrentPCB != null
                                    ? _CurrentPCB.pid
                                    : "unknown"));
                            _KernelInterruptQueue.enqueue(new TSOS.Interrupt(CONTEXT_SWITCH_IRQ, []));
                        }
                    }
                    // Single-step mode.
                }
                else if (_NextStep) {
                    // Execute exactly one instruction.
                    _CPU.cycle();
                    if (!_CPU.isExecuting) {
                        if (_CpuScheduler != null) {
                            _CpuScheduler.resetCycleCount();
                        }
                        if (_ReadyQueue != null &&
                            _ReadyQueue.getSize() > 0) {
                            _KernelInterruptQueue.enqueue(new TSOS.Interrupt(CONTEXT_SWITCH_IRQ, []));
                        }
                    }
                    else if (_CpuScheduler != null) {
                        _CpuScheduler.incrementCycleCount();
                        if (_CpuScheduler.shouldContextSwitch()) {
                            this.krnTrace("Quantum expired for PID " +
                                (_CurrentPCB != null
                                    ? _CurrentPCB.pid
                                    : "unknown"));
                            _KernelInterruptQueue.enqueue(new TSOS.Interrupt(CONTEXT_SWITCH_IRQ, []));
                        }
                    }
                    // Require another click
                    // before running again.
                    _NextStep =
                        false;
                }
            }
            else {
                // No interrupt and no process executing.
                this.krnTrace("Idle");
            }
            // Refresh process statistics after each clock pulse.
            TSOS.Control.updateProcessQueueDisplay();
            // A run/runall command defers the next shell prompt until
            // there are no more ready processes and the CPU has stopped.
            if (_OsShell != null && _OsShell.waitingForProcessPrompt &&
                !_CPU.isExecuting &&
                (_ReadyQueue == null || _ReadyQueue.getSize() === 0)) {
                _OsShell.completeProcessPrompt();
            }
        }
        //
        // Interrupt Handling
        //
        krnEnableInterrupts() {
            // Keyboard
            TSOS.Devices.hostEnableKeyboardInterrupt();
            // Put more here.
        }
        krnDisableInterrupts() {
            // Keyboard
            TSOS.Devices.hostDisableKeyboardInterrupt();
            // Put more here.
        }
        krnInterruptHandler(irq, params) {
            // Trace our entrance here so we can compute
            // Interrupt Latency by analyzing the log file later on.
            this.krnTrace("Handling IRQ~" +
                irq);
            // Invoke the requested Interrupt Service Routine.
            switch (irq) {
                case TIMER_IRQ:
                    this.krnTimerISR();
                    break;
                case KEYBOARD_IRQ:
                    _krnKeyboardDriver.isr(params);
                    _StdIn.handleInput();
                    break;
                case CONTEXT_SWITCH_IRQ:
                    _Dispatcher.contextSwitch();
                    break;
                default:
                    this.krnTrapError("Invalid Interrupt Request. irq=" +
                        irq +
                        " params=[" +
                        params +
                        "]");
            }
        }
        krnTimerISR() {
            // The built-in TIMER Interrupt Service Routine.
            // Round Robin scheduling uses the
            // context-switch software interrupt.
        }
        //
        // System Calls...
        //
        // Some ideas:
        // - ReadConsole
        // - WriteConsole
        // - CreateProcess
        // - ExitProcess
        // - WaitForProcessToExit
        // - CreateFile
        // - OpenFile
        // - ReadFile
        // - WriteFile
        // - CloseFile
        //
        // OS Utility Routines
        //
        krnTrace(msg) {
            if (_Trace) {
                if (msg === "Idle") {
                    // We can't log every idle clock pulse because
                    // it would quickly lag the browser.
                    if (_OSclock % 10 == 0) {
                        TSOS.Control.hostLog(msg, "OS");
                    }
                }
                else {
                    TSOS.Control.hostLog(msg, "OS");
                }
            }
        }
        krnTrapError(msg) {
            TSOS.Control.hostLog("OS ERROR - TRAP: " +
                msg);
            // Display a BSOD-style error screen
            // on the console.
            _DrawingContext.fillStyle =
                "blue";
            _DrawingContext.fillRect(0, 0, _Canvas.width, _Canvas.height);
            _DrawingContext.fillStyle =
                "white";
            _DrawingContext.drawText(_DefaultFontFamily, 24, 20, 60, "ClynchOS has encountered a fatal error.");
            _DrawingContext.drawText(_DefaultFontFamily, 18, 20, 100, "Error: " +
                msg);
            _DrawingContext.drawText(_DefaultFontFamily, 16, 20, 140, "System halted.");
            this.krnShutdown();
        }
    }
    TSOS.Kernel = Kernel;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=kernel.js.map