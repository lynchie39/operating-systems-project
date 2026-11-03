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

        private getAddress(): number {

            var lowByte =
                _MemoryAccessor.readLogical(
                    this.PC + 1
                );

            var highByte =
                _MemoryAccessor.readLogical(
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

            // Fetch the next instruction using the
            // current process's logical address space.
            this.IR =
                _MemoryAccessor.readLogical(
                    this.PC
                );

            // Execute the instruction.
            switch (this.IR) {

                case "A9":

                    // Load the accumulator with a constant.
                    this.PC++;

                    this.Acc =
                        parseInt(
                            _MemoryAccessor.readLogical(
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
                            _MemoryAccessor.readLogical(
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

                    _MemoryAccessor.writeLogical(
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
                            _MemoryAccessor.readLogical(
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
                            _MemoryAccessor.readLogical(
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
                            _MemoryAccessor.readLogical(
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
                            _MemoryAccessor.readLogical(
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
                            _MemoryAccessor.readLogical(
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
                            _MemoryAccessor.readLogical(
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
                            _MemoryAccessor.readLogical(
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
                            _MemoryAccessor.readLogical(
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

                    _MemoryAccessor.writeLogical(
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
                            _MemoryAccessor.readLogical(
                                stringAddress
                            ) !== "00"
                        ) {

                            output +=
                                String.fromCharCode(
                                    parseInt(
                                        _MemoryAccessor.readLogical(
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

                    _Kernel.krnTrapError(
                        "Invalid Op Code: " +
                        this.IR
                    );

                    break;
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