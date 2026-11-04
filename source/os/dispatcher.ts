/* ------------
     Dispatcher.ts

     Handles process context switching for ClynchOS.
     ------------ */

module TSOS {

    export class Dispatcher {

        constructor() {
        }

        public contextSwitch(): void {

            if (_CurrentPCB != null) {

                // Save the current CPU state into its PCB.
                _CurrentPCB.pc =
                    _CPU.PC;

                _CurrentPCB.ir =
                    _CPU.IR;

                _CurrentPCB.acc =
                    _CPU.Acc;

                _CurrentPCB.xReg =
                    _CPU.Xreg;

                _CurrentPCB.yReg =
                    _CPU.Yreg;

                _CurrentPCB.zFlag =
                    _CPU.Zflag;


                // If the current process is still active,
                // put it back in the Ready Queue.
                if (
                    _CurrentPCB.state !== "Terminated"
                ) {

                    _CurrentPCB.state =
                        "Ready";

                    _ReadyQueue.enqueue(
                        _CurrentPCB
                    );
                }
            }


            // If nothing else is waiting, stop the CPU.
            if (
                _ReadyQueue == null ||
                _ReadyQueue.getSize() === 0
            ) {

                _CPU.isExecuting =
                    false;

                _CpuScheduler.resetCycleCount();

                return;
            }


            // Get the next process.
            _CurrentPCB =
                _ReadyQueue.dequeue();

            _CurrentPCB.state =
                "Running";


            // Restore that process's CPU state.
            _CPU.PC =
                _CurrentPCB.pc;

            _CPU.IR =
                _CurrentPCB.ir;

            _CPU.Acc =
                _CurrentPCB.acc;

            _CPU.Xreg =
                _CurrentPCB.xReg;

            _CPU.Yreg =
                _CurrentPCB.yReg;

            _CPU.Zflag =
                _CurrentPCB.zFlag;


            _CPU.isExecuting =
                true;


            // New process gets a fresh quantum.
            _CpuScheduler.resetCycleCount();


            Control.updateCPUDisplay();

            Control.updatePCBDisplay();


            _Kernel.krnTrace(
                "Context switch to PID " +
                _CurrentPCB.pid
            );
        }
    }
}