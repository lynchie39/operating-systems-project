/* ------------
     MemoryAccessor.ts

     Provides controlled access to physical memory.
     ------------ */
var TSOS;
(function (TSOS) {
    class MemoryAccessor {
        constructor() {
        }
        read(address) {
            return _Memory.memory[address];
        }
        write(address, value) {
            _Memory.memory[address] = value;
        }
    }
    TSOS.MemoryAccessor = MemoryAccessor;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=memoryAccessor.js.map