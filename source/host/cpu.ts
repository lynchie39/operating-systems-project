/* ------------
     CPU.ts

     Routines for the host CPU simulation, NOT for the OS itself.
     In this manner, it's A LITTLE BIT like a hypervisor,
     in that the Document environment inside a browser is the "bare metal" (so to speak) for which we write code
     that hosts our client OS. But that analogy only goes so far, and the lines are blurred, because we are using
     TypeScript/JavaScript in both the host and client environments.

     This code references page numbers in the text book:
     Operating System Concepts 8th edition by Silberschatz, Galvin, and Gagne.  ISBN 978-0-470-12872-5
     ------------ */

module TSOS {

    export class Cpu {

        constructor(public PC: number = 0,
                    public Acc: number = 0,
                    public Xreg: number = 0,
                    public Yreg: number = 0,
                    public Zflag: number = 0,
                    public IR: string = "00",
                    public isExecuting: boolean = false) {

        }

        public init(): void {
            this.PC = 0;
            this.Acc = 0;
            this.Xreg = 0;
            this.Yreg = 0;
            this.Zflag = 0;
            this.IR = "00";
            this.isExecuting = false;
        }

        // Stop the current instruction immediately if protected memory access fails.
        private readProtected(address: number): string {
            var value = _MemoryAccessor.readLogical(address);
            if (!this.isExecuting) {
                throw "CPU_MEMORY_VIOLATION";
            }
            return value;
        }

        private writeProtected(address: number, value: string): void {
            _MemoryAccessor.writeLogical(address, value);
            if (!this.isExecuting) {
                throw "CPU_MEMORY_VIOLATION";
            }
        }

        private getAddress(): number {

            var lowByte =
                this.readProtected(
                    this.PC + 1
                );

            var highByte =
                this.readProtected(
                    this.PC + 2
                );

            return parseInt(
                highByte + lowByte,
                16
            );
        }

        public cycle(): void {

            _Kernel.krnTrace(
                "CPU cycle"
            );

            try {

            // Fetch the next instruction using the
            // current process's logical address space.
            this.IR =
                this.readProtected(
                    this.PC
                );

            // Execute the instruction.
            switch (this.IR) {

                case "A9":

                    // Load the accumulator with a constant.
                    this.PC++;

                    this.Acc =
                        parseInt(
                            this.readProtected(
                                this.PC
                            ),
                            16
                        );

                    this.PC++;

                    break;


                case "AD": {

                    // Load the accumulator from memory.
                    var loadAccAddress =
                        this.getAddress();

                    this.Acc =
                        parseInt(
                            this.readProtected(
                                loadAccAddress
                            ),
                            16
                        );

                    this.PC += 3;

                    break;
                }


                case "8D": {

                    // Store the accumulator in memory.
                    var storeAddress =
                        this.getAddress();

                    var storeValue =
                        this.Acc
                            .toString(16)
                            .toUpperCase();

                    if (
                        storeValue.length < 2
                    ) {

                        storeValue =
                            "0" + storeValue;
                    }

                    this.writeProtected(
                        storeAddress,
                        storeValue
                    );

                    this.PC += 3;

                    break;
                }


                case "6D": {

                    // Add the value stored in memory
                    // to the accumulator.
                    var addAddress =
                        this.getAddress();

                    var addValue =
                        parseInt(
                            this.readProtected(
                                addAddress
                            ),
                            16
                        );

                    this.Acc +=
                        addValue;

                    // Keep accumulator to one byte.
                    this.Acc =
                        this.Acc & 0xFF;

                    this.PC += 3;

                    break;
                }


                case "A2":

                    // Load X register with a constant.
                    this.PC++;

                    this.Xreg =
                        parseInt(
                            this.readProtected(
                                this.PC
                            ),
                            16
                        );

                    this.PC++;

                    break;


                case "AE": {

                    // Load X register from memory.
                    var loadXAddress =
                        this.getAddress();

                    this.Xreg =
                        parseInt(
                            this.readProtected(
                                loadXAddress
                            ),
                            16
                        );

                    this.PC += 3;

                    break;
                }


                case "A0":

                    // Load Y register with a constant.
                    this.PC++;

                    this.Yreg =
                        parseInt(
                            this.readProtected(
                                this.PC
                            ),
                            16
                        );

                    this.PC++;

                    break;


                case "AC": {

                    // Load Y register from memory.
                    var loadYAddress =
                        this.getAddress();

                    this.Yreg =
                        parseInt(
                            this.readProtected(
                                loadYAddress
                            ),
                            16
                        );

                    this.PC += 3;

                    break;
                }


                case "EA":

                    // No operation.
                    this.PC++;

                    break;


                case "EC": {

                    // Compare a byte in memory
                    // to the X register.
                    var compareAddress =
                        this.getAddress();

                    var compareValue =
                        parseInt(
                            this.readProtected(
                                compareAddress
                            ),
                            16
                        );

                    if (
                        this.Xreg === compareValue
                    ) {

                        this.Zflag = 1;

                    } else {

                        this.Zflag = 0;
                    }

                    this.PC += 3;

                    break;
                }


                case "D0": {

                    // Branch if the Z flag is zero.
                    this.PC++;

                    var branchOffset =
                        parseInt(
                            this.readProtected(
                                this.PC
                            ),
                            16
                        );

                    if (
                        this.Zflag === 0
                    ) {

                        this.PC =
                            this.PC +
                            1 +
                            branchOffset;

                        // Wrap around inside the
                        // process's logical 256-byte space.
                        if (
                            this.PC > 255
                        ) {

                            this.PC =
                                this.PC - 256;
                        }

                    } else {

                        this.PC++;
                    }

                    break;
                }


                case "EE": {

                    // Increment a byte in memory.
                    var incrementAddress =
                        this.getAddress();

                    var incrementValue =
                        parseInt(
                            this.readProtected(
                                incrementAddress
                            ),
                            16
                        );

                    incrementValue =
                        (incrementValue + 1) &
                        0xFF;

                    var incrementHexValue =
                        incrementValue
                            .toString(16)
                            .toUpperCase();

                    if (
                        incrementHexValue.length < 2
                    ) {

                        incrementHexValue =
                            "0" +
                            incrementHexValue;
                    }

                    this.writeProtected(
                        incrementAddress,
                        incrementHexValue
                    );

                    this.PC += 3;

                    break;
                }


                case "FF":

                    // System call.
                    if (
                        this.Xreg === 1
                    ) {

                        // X = 1:
                        // Print integer stored in Y.
                        _StdOut.putText(
                            this.Yreg.toString()
                        );

                    } else if (
                        this.Xreg === 2
                    ) {

                        // X = 2:
                        // Print 00-terminated string
                        // beginning at logical address Y.
                        var stringAddress =
                            this.Yreg;

                        var output =
                            "";

                        while (
                            this.readProtected(
                                stringAddress
                            ) !== "00"
                        ) {

                            output +=
                                String.fromCharCode(
                                    parseInt(
                                        this.readProtected(
                                            stringAddress
                                        ),
                                        16
                                    )
                                );

                            stringAddress++;

                            // Prevent the string from
                            // crossing the partition boundary.
                            if (
                                stringAddress > 255
                            ) {

                                break;
                            }
                        }

                        _StdOut.putText(
                            output
                        );
                    }

                    this.PC++;

                    break;


                case "00":

                    // Break / program complete.
                    this.isExecuting =
                        false;

                    if (
                        _CurrentPCB != null
                    ) {

                        _CurrentPCB.state =
                            "Terminated";
                    }

                    this.PC++;

                    break;


                default:

                    // Stop execution if an invalid
                    // opcode is encountered.
                    this.isExecuting =
                        false;

                    if (
                        _CurrentPCB != null
                    ) {

                        _CurrentPCB.state =
                            "Terminated";
                    }

                    var failedPID =
                        _CurrentPCB != null
                            ? _CurrentPCB.pid.toString()
                            : "unknown";

                    _Kernel.krnTrace(
                        "PID " + failedPID +
                        " terminated: invalid opcode " + this.IR
                    );

                    _StdOut.advanceLine();
                    _StdOut.putText(
                        "PID " + failedPID +
                        " terminated: invalid opcode " + this.IR
                    );
                    _StdOut.advanceLine();
                    _OsShell.putPrompt();

                    break;
            }

            } catch (error) {
                // The memory accessor already reported and terminated the process.
                // Re-throw unrelated errors instead of hiding programming bugs.
                if (error !== "CPU_MEMORY_VIOLATION") {
                    throw error;
                }
            }


            // Keep the PCB synchronized with the CPU.
            if (
                _CurrentPCB != null
            ) {

                _CurrentPCB.pc =
                    this.PC;

                _CurrentPCB.ir =
                    this.IR;

                _CurrentPCB.acc =
                    this.Acc;

                _CurrentPCB.xReg =
                    this.Xreg;

                _CurrentPCB.yReg =
                    this.Yreg;

                _CurrentPCB.zFlag =
                    this.Zflag;
            }

            // Release RAM and swap metadata for a finished process.
            // Do this after saving its final CPU registers so the PCB
            // keeps the completed program's state for the process table.
            if (_CurrentPCB != null && _CurrentPCB.state === "Terminated") {
                if (_CurrentPCB.location === "Memory" &&
                    _CurrentPCB.partition >= 0) {
                    _MemoryManager.clearPartition(_CurrentPCB.partition);
                }

                (new Swapper()).removeSwapFile(_CurrentPCB);
                _CurrentPCB.location = "None";
                _CurrentPCB.partition = -1;
                _CurrentPCB.base = -1;
                _CurrentPCB.limit = -1;
            }


            // Update CPU, PCB, and memory displays
            // after every instruction.
            Control.updateCPUDisplay();

            Control.updatePCBDisplay();

            Control.updateMemoryDisplay();


            // TODO: Accumulate CPU usage and
            // profiling statistics here.
        }
    }
}