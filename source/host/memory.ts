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

            // Part Three / Lab 011:
            // Three 256-byte memory partitions = 768 bytes total.
            for (var i = 0; i < 768; i++) {
                this.memory[i] = "00";
            }
        }
    }
}