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
            var lowByte = _MemoryAccessor.read(this.PC + 1);
            var highByte = _MemoryAccessor.read(this.PC + 2);

            return parseInt(highByte + lowByte, 16);
        }

        public cycle(): void {
            _Kernel.krnTrace("CPU cycle");

            // Fetch the next instruction from memory.
            this.IR = _MemoryAccessor.read(this.PC);

            // Execute the instruction.
            switch (this.IR) {

                case "A9":
                    // Load the accumulator with a constant.
                    this.PC++;

                    this.Acc = parseInt(
                        _MemoryAccessor.read(this.PC),
                        16
                    );

                    this.PC++;
                    break;

                case "AD": {
                    // Load the accumulator from memory.
                    var loadAccAddress = this.getAddress();

                    this.Acc = parseInt(
                        _MemoryAccessor.read(loadAccAddress),
                        16
                    );

                    this.PC += 3;
                    break;
                }

                case "8D": {
                    // Store the accumulator in memory.
                    var storeAddress = this.getAddress();

                    var storeValue = this.Acc
                        .toString(16)
                        .toUpperCase();

                    if (storeValue.length < 2) {
                        storeValue = "0" + storeValue;
                    }

                    _MemoryAccessor.write(
                        storeAddress,
                        storeValue
                    );

                    this.PC += 3;
                    break;
                }

                case "6D": {
                    // Add the value stored in memory to the accumulator.
                    var addAddress = this.getAddress();

                    var addValue = parseInt(
                        _MemoryAccessor.read(addAddress),
                        16
                    );

                    this.Acc += addValue;

                    // Keep the accumulator to one byte.
                    this.Acc = this.Acc & 0xFF;

                    this.PC += 3;
                    break;
                }

                case "A2":
                    // Load the X register with a constant.
                    this.PC++;

                    this.Xreg = parseInt(
                        _MemoryAccessor.read(this.PC),
                        16
                    );

                    this.PC++;
                    break;

                case "AE": {
                    // Load the X register from memory.
                    var loadXAddress = this.getAddress();

                    this.Xreg = parseInt(
                        _MemoryAccessor.read(loadXAddress),
                        16
                    );

                    this.PC += 3;
                    break;
                }

                case "A0":
                    // Load the Y register with a constant.
                    this.PC++;

                    this.Yreg = parseInt(
                        _MemoryAccessor.read(this.PC),
                        16
                    );

                    this.PC++;
                    break;

                case "AC": {
                    // Load the Y register from memory.
                    var loadYAddress = this.getAddress();

                    this.Yreg = parseInt(
                        _MemoryAccessor.read(loadYAddress),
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
                    // Compare a byte in memory to the X register.
                    var compareAddress = this.getAddress();

                    var compareValue = parseInt(
                        _MemoryAccessor.read(compareAddress),
                        16
                    );

                    if (this.Xreg === compareValue) {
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

                    var branchOffset = parseInt(
                        _MemoryAccessor.read(this.PC),
                        16
                    );

                    if (this.Zflag === 0) {
                        this.PC = this.PC + 1 + branchOffset;

                        // Wrap around inside the 256-byte memory space.
                        if (this.PC > 255) {
                            this.PC = this.PC - 256;
                        }
                    } else {
                        this.PC++;
                    }

                    break;
                }

                case "EE": {
                    // Increment the value of a byte in memory.
                    var incrementAddress = this.getAddress();

                    var incrementValue = parseInt(
                        _MemoryAccessor.read(incrementAddress),
                        16
                    );

                    incrementValue = (incrementValue + 1) & 0xFF;

                    var incrementHexValue = incrementValue
                        .toString(16)
                        .toUpperCase();

                    if (incrementHexValue.length < 2) {
                        incrementHexValue = "0" + incrementHexValue;
                    }

                    _MemoryAccessor.write(
                        incrementAddress,
                        incrementHexValue
                    );

                    this.PC += 3;
                    break;
                }

                case "FF":
                    // System call.
                    if (this.Xreg === 1) {

                        // X = 1:
                        // Print the integer stored in the Y register.
                        _StdOut.putText(
                            this.Yreg.toString()
                        );

                    } else if (this.Xreg === 2) {

                        // X = 2:
                        // Print the 00-terminated string beginning
                        // at the memory address stored in Y.
                        var stringAddress = this.Yreg;
                        var output = "";

                        while (_MemoryAccessor.read(stringAddress) !== "00") {

                            output += String.fromCharCode(
                                parseInt(
                                    _MemoryAccessor.read(stringAddress),
                                    16
                                )
                            );

                            stringAddress++;
                        }

                        _StdOut.putText(output);
                    }

                    this.PC++;
                    break;

                case "00":
                    // Break / program complete.
                    this.isExecuting = false;

                    if (_CurrentPCB != null) {
                        _CurrentPCB.state = "Terminated";
                    }

                    this.PC++;
                    break;

                default:
                    // Stop execution if an invalid opcode is encountered.
                    this.isExecuting = false;

                    _Kernel.krnTrapError(
                        "Invalid Op Code: " + this.IR
                    );

                    break;
            }

            // Keep the PCB synchronized with the CPU.
            if (_CurrentPCB != null) {
                _CurrentPCB.pc = this.PC;
                _CurrentPCB.ir = this.IR;
                _CurrentPCB.acc = this.Acc;
                _CurrentPCB.xReg = this.Xreg;
                _CurrentPCB.yReg = this.Yreg;
                _CurrentPCB.zFlag = this.Zflag;
            }

            // Update the CPU and PCB displays after every instruction.
            Control.updateCPUDisplay();
            Control.updatePCBDisplay();

            // TODO: Accumulate CPU usage and profiling statistics here.
            // Do the real work here. Be sure to set this.isExecuting appropriately.
        }
    }
}