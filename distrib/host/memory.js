/* ------------
     Memory.ts

     Simulates the physical memory hardware for ClynchOS.
     ------------ */
var TSOS;
(function (TSOS) {
    class Memory {
        memory = [];
        constructor() {
        }
        init() {
            this.memory = [];
            // Part 2 uses 256 bytes of memory.
            for (var i = 0; i < 256; i++) {
                this.memory[i] = "00";
            }
        }
    }
    TSOS.Memory = Memory;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=memory.js.map