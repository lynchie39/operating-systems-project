/* ------------
     CpuScheduler.ts

     Handles CPU scheduling for ClynchOS.
     ------------ */

module TSOS {

    export class CpuScheduler {

        public quantum: number = 6;
        public cycleCount: number = 0;

        constructor() {
        }

        public resetCycleCount(): void {
            this.cycleCount = 0;
        }

        public incrementCycleCount(): void {
            this.cycleCount++;
        }

        public shouldContextSwitch(): boolean {

            if (
                _ReadyQueue == null ||
                _ReadyQueue.getSize() === 0
            ) {
                return false;
            }

            return (
                this.cycleCount >=
                this.quantum
            );
        }
    }
}