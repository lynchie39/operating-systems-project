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
            // Part Three / Lab 011:
            // Three 256-byte memory partitions = 768 bytes total.
            for (var i = 0; i < 768; i++) {
                this.memory[i] = "00";
            }
        }
    }
    TSOS.Memory = Memory;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=memory.js.map