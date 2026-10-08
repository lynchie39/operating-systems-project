/* ------------
     Memory.ts

     Simulates the physical memory hardware for ClynchOS.
     ------------ */
var TSOS;
(function (TSOS) {
    var Memory = /** @class */ (function () {
        function Memory() {
            this.memory = [];
        }
        Memory.prototype.init = function () {
            this.memory = [];
            // Part 2 uses 256 bytes of memory.
            for (var i = 0; i < 256; i++) {
                this.memory[i] = "00";
            }
        };
        return Memory;
    }());
    TSOS.Memory = Memory;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=memory.js.map