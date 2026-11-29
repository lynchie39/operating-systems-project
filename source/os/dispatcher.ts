/* ------------
     Dispatcher.ts

     Handles process context switching for ClynchOS.
     ------------ */

module TSOS {

    export class Dispatcher {

        constructor() {
        }

        // Find a memory-resident process that can be rolled out.
        // Never choose the process about to be dispatched.
        private findSwapVictim(next: PCB): PCB {

            // Prefer a resident process that has not been scheduled yet.
            for (var i = 0; i < _ResidentList.length; i++) {
                var pcb = _ResidentList[i];
                if (pcb !== next && pcb.location === "Memory" &&
                    pcb.partition >= 0 && pcb.state === "Resident") {
                    return pcb;
                }
            }

            // Otherwise a Ready process is safe to move to disk.
            for (var j = 0; j < _ResidentList.length; j++) {
                var readyPCB = _ResidentList[j];
                if (readyPCB !== next && readyPCB.location === "Memory" &&
                    readyPCB.partition >= 0 && readyPCB.state === "Ready") {
                    return readyPCB;
                }
            }

            return null;
        }

        // Make sure the next process has a physical partition.
        private ensureInMemory(next: PCB): boolean {

            if (next.location === "Memory") {
                return next.partition >= 0;
            }

            if (next.location !== "Disk") {
                return false;
            }

            var swapper = new Swapper();

            if (_MemoryManager.getFreePartition() === -1) {
                var victim = this.findSwapVictim(next);

                if (victim == null || !swapper.rollOut(victim)) {
                    _Kernel.krnTrace(
                        "Unable to free memory for PID " + next.pid
                    );
                    return false;
                }
            }

            if (!swapper.rollIn(next)) {
                _Kernel.krnTrace(
                    "Unable to roll in PID " + next.pid
                );
                return false;
            }

            return true;
        }

        public contextSwitch(): void {

            // Preserve the running process's registers before dispatching.
            if (_CurrentPCB != null && _CurrentPCB.state === "Running") {

                _CurrentPCB.pc = _CPU.PC;
                _CurrentPCB.ir = _CPU.IR;
                _CurrentPCB.acc = _CPU.Acc;
                _CurrentPCB.xReg = _CPU.Xreg;
                _CurrentPCB.yReg = _CPU.Yreg;
                _CurrentPCB.zFlag = _CPU.Zflag;

                _CurrentPCB.state = "Ready";
                _ReadyQueue.enqueue(_CurrentPCB);
            }

            // A terminated process no longer needs its physical partition.
            if (_CurrentPCB != null && _CurrentPCB.state === "Terminated" &&
                _CurrentPCB.location === "Memory" &&
                _CurrentPCB.partition >= 0) {
                _MemoryManager.clearPartition(_CurrentPCB.partition);
                _CurrentPCB.partition = -1;
                _CurrentPCB.base = 0;
                _CurrentPCB.limit = 255;
                _CurrentPCB.location = "None";
            }

            // No process should execute during a swap operation.
            _CPU.isExecuting = false;

            // Skip failed processes without trapping the whole OS.
            while (_ReadyQueue != null && _ReadyQueue.getSize() > 0) {

                var next = _ReadyQueue.dequeue();

                if (next.state === "Terminated") {
                    continue;
                }

                if (!this.ensureInMemory(next)) {
                    next.state = "Terminated";
                    _Kernel.krnTrace(
                        "PID " + next.pid + " terminated: swap failed"
                    );
                    continue;
                }

                _CurrentPCB = next;
                _CurrentPCB.state = "Running";

                // Restore the selected process's CPU state.
                _CPU.PC = next.pc;
                _CPU.IR = next.ir;
                _CPU.Acc = next.acc;
                _CPU.Xreg = next.xReg;
                _CPU.Yreg = next.yReg;
                _CPU.Zflag = next.zFlag;
                _CPU.isExecuting = true;

                _CpuScheduler.resetCycleCount();
                Control.updateCPUDisplay();
                Control.updatePCBDisplay();
                Control.updateMemoryDisplay();

                _Kernel.krnTrace(
                    "Context switch to PID " + next.pid
                );
                return;
            }

            _CurrentPCB = null;
            _CPU.isExecuting = false;
            _CpuScheduler.resetCycleCount();
            Control.updatePCBDisplay();
            Control.updateMemoryDisplay();
        }
    }
}
