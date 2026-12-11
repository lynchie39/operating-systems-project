/* ------------
     MemoryAccessor.ts

     Provides controlled access to physical memory.
     ------------ */
var TSOS;
(function (TSOS) {
    class MemoryAccessor {
        constructor() {
        }
        // Physical memory read.
        // Used by the OS / memory manager.
        read(address) {
            return _Memory.memory[address];
        }
        // Physical memory write.
        // Used by the OS / memory manager.
        write(address, value) {
            _Memory.memory[address] = value;
        }
        // Convert a process-relative logical address
        // into a physical memory address.
        translateAddress(address) {
            if (_CurrentPCB == null) {
                return address;
            }
            var partitionSize = _CurrentPCB.limit -
                _CurrentPCB.base;
            // Make sure the process stays inside
            // its own 256-byte partition.
            if (address < 0 ||
                address > partitionSize) {
                this.memoryViolation(address);
                return -1;
            }
            var physicalAddress = _CurrentPCB.base +
                address;
            // Extra base/limit protection.
            if (physicalAddress < _CurrentPCB.base ||
                physicalAddress > _CurrentPCB.limit) {
                this.memoryViolation(address);
                return -1;
            }
            return physicalAddress;
        }
        // Protected read used by the CPU.
        readLogical(address) {
            var physicalAddress = this.translateAddress(address);
            if (physicalAddress === -1) {
                return "00";
            }
            return _Memory.memory[physicalAddress];
        }
        // Protected write used by the CPU.
        writeLogical(address, value) {
            var physicalAddress = this.translateAddress(address);
            if (physicalAddress === -1) {
                return;
            }
            _Memory.memory[physicalAddress] = value;
        }
        memoryViolation(address) {
            if (_CPU != null) {
                _CPU.isExecuting = false;
            }
            if (_CurrentPCB != null) {
                _CurrentPCB.state =
                    "Terminated";
            }
            TSOS.Control.updatePCBDisplay();
            _Kernel.krnTrace("Memory access violation by PID " +
                (_CurrentPCB != null
                    ? _CurrentPCB.pid
                    : "unknown") +
                " at logical address " +
                address);
            _StdOut.advanceLine();
            _StdOut.putText("Memory access violation. Process terminated.");
            _StdOut.advanceLine();
            _OsShell.putPrompt();
        }
    }
    TSOS.MemoryAccessor = MemoryAccessor;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=memoryAccessor.js.map