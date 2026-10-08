/* ------------
     Memory.ts

     Simulates the physical memory hardware for ClynchOS.
     ------------ */

module TSOS {

    export class Memory {

        public memory = [];

        constructor() {
        }

        public init(): void {
            this.memory = [];

            // Part 2 uses 256 bytes of memory.
            for (var i = 0; i < 256; i++) {
                this.memory[i] = "00";
            }
        }
    }
}