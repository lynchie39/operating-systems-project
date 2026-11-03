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
var TSOS;
(function (TSOS) {
    var Cpu = /** @class */ (function () {
        function Cpu(PC, Acc, Xreg, Yreg, Zflag, IR, isExecuting) {
            if (PC === void 0) { PC = 0; }
            if (Acc === void 0) { Acc = 0; }
            if (Xreg === void 0) { Xreg = 0; }
            if (Yreg === void 0) { Yreg = 0; }
            if (Zflag === void 0) { Zflag = 0; }
            if (IR === void 0) { IR = "00"; }
            if (isExecuting === void 0) { isExecuting = false; }
            this.PC = PC;
            this.Acc = Acc;
            this.Xreg = Xreg;
            this.Yreg = Yreg;
            this.Zflag = Zflag;
            this.IR = IR;
            this.isExecuting = isExecuting;
        }
        Cpu.prototype.init = function () {
            this.PC = 0;
            this.Acc = 0;
            this.Xreg = 0;
            this.Yreg = 0;
            this.Zflag = 0;
            this.IR = "00";
            this.isExecuting = false;
        };
        Cpu.prototype.getAddress = function () {
            var lowByte = _MemoryAccessor.read(this.PC + 1);
            var highByte = _MemoryAccessor.read(this.PC + 2);
            return parseInt(highByte + lowByte, 16);
        };
        Cpu.prototype.cycle = function () {
            _Kernel.krnTrace("CPU cycle");
            // Fetch the next instruction from memory.
            this.IR = _MemoryAccessor.read(this.PC);
            // Execute the instruction.
            switch (this.IR) {
                case "A9":
                    // Load the accumulator with a constant.
                    this.PC++;
                    this.Acc = parseInt(_MemoryAccessor.read(this.PC), 16);
                    this.PC++;
                    break;
                case "AD": {
                    // Load the accumulator from memory.
                    var address = this.getAddress();
                    this.Acc = parseInt(_MemoryAccessor.read(address), 16);
                    this.PC += 3;
                    break;
                }
                case "8D": {
                    // Store the accumulator in memory.
                    var address = this.getAddress();
                    var value = this.Acc
                        .toString(16)
                        .toUpperCase();
                    if (value.length < 2) {
                        value = "0" + value;
                    }
                    _MemoryAccessor.write(address, value);
                    this.PC += 3;
                    break;
                }
                case "6D": {
                    // Add the value stored in memory to the accumulator.
                    var address = this.getAddress();
                    var value = parseInt(_MemoryAccessor.read(address), 16);
                    this.Acc += value;
                    // Keep the accumulator to one byte.
                    this.Acc = this.Acc & 0xFF;
                    this.PC += 3;
                    break;
                }
                case "A2":
                    // Load the X register with a constant.
                    this.PC++;
                    this.Xreg = parseInt(_MemoryAccessor.read(this.PC), 16);
                    this.PC++;
                    break;
                case "AE": {
                    // Load the X register from memory.
                    var address = this.getAddress();
                    this.Xreg = parseInt(_MemoryAccessor.read(address), 16);
                    this.PC += 3;
                    break;
                }
                case "A0":
                    // Load the Y register with a constant.
                    this.PC++;
                    this.Yreg = parseInt(_MemoryAccessor.read(this.PC), 16);
                    this.PC++;
                    break;
                case "AC": {
                    // Load the Y register from memory.
                    var address = this.getAddress();
                    this.Yreg = parseInt(_MemoryAccessor.read(address), 16);
                    this.PC += 3;
                    break;
                }
                case "EA":
                    // No operation.
                    this.PC++;
                    break;
                case "EC": {
                    // Compare a byte in memory to the X register.
                    var address = this.getAddress();
                    var value = parseInt(_MemoryAccessor.read(address), 16);
                    if (this.Xreg === value) {
                        this.Zflag = 1;
                    }
                    else {
                        this.Zflag = 0;
                    }
                    this.PC += 3;
                    break;
                }
                case "D0": {
                    // Branch if the Z flag is zero.
                    this.PC++;
                    var offset = parseInt(_MemoryAccessor.read(this.PC), 16);
                    if (this.Zflag === 0) {
                        this.PC = this.PC + 1 + offset;
                        // Wrap around inside the 256-byte memory space.
                        if (this.PC > 255) {
                            this.PC = this.PC - 256;
                        }
                    }
                    else {
                        this.PC++;
                    }
                    break;
                }
                case "EE": {
                    // Increment the value of a byte in memory.
                    var address = this.getAddress();
                    var value = parseInt(_MemoryAccessor.read(address), 16);
                    value = (value + 1) & 0xFF;
                    var hexValue = value
                        .toString(16)
                        .toUpperCase();
                    if (hexValue.length < 2) {
                        hexValue = "0" + hexValue;
                    }
                    _MemoryAccessor.write(address, hexValue);
                    this.PC += 3;
                    break;
                }
                case "FF":
                    // System call.
                    if (this.Xreg === 1) {
                        // X = 1:
                        // Print the integer stored in the Y register.
                        _StdOut.putText(this.Yreg.toString());
                    }
                    else if (this.Xreg === 2) {
                        // X = 2:
                        // Print the 00-terminated string beginning
                        // at the memory address stored in Y.
                        var address = this.Yreg;
                        var output = "";
                        while (_MemoryAccessor.read(address) !== "00") {
                            output += String.fromCharCode(parseInt(_MemoryAccessor.read(address), 16));
                            address++;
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
                    _Kernel.krnTrapError("Invalid Op Code: " + this.IR);
                    break;
            }
            // TODO: Accumulate CPU usage and profiling statistics here.
            // Do the real work here. Be sure to set this.isExecuting appropriately.
        };
        return Cpu;
    }());
    TSOS.Cpu = Cpu;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=cpu.js.map