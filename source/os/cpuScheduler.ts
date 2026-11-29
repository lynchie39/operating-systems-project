/* ------------
     CpuScheduler.ts

     CPU scheduling for ClynchOS.
     Supports Round Robin and First-Come First-Served.
     ------------ */

module TSOS {

    export class CpuScheduler {

        public quantum: number = 6;
        public cycleCount: number = 0;
        public schedulingAlgorithm: string = "rr";

        constructor() {
        }

        // Count completed CPU instruction cycles.
        public incrementCycleCount(): void {
            this.cycleCount++;
        }

        // Begin a fresh quantum whenever the dispatcher changes processes.
        public resetCycleCount(): void {
            this.cycleCount = 0;
        }

        // Only Round Robin preempts processes when the quantum expires.
        // FCFS lets the currently running process finish or terminate.
        public shouldContextSwitch(): boolean {

            if (this.schedulingAlgorithm !== "rr") {
                return false;
            }

            if (_ReadyQueue == null || _ReadyQueue.getSize() === 0) {
                return false;
            }

            return this.cycleCount >= this.quantum;
        }

        // Select a scheduling algorithm. Shell commands will be added in #68.
        public setSchedulingAlgorithm(algorithm: string): boolean {

            if (algorithm !== "rr" && algorithm !== "fcfs") {
                return false;
            }

            this.schedulingAlgorithm = algorithm;
            this.resetCycleCount();

            if (_Kernel != null) {
                _Kernel.krnTrace("Scheduling algorithm set to " + algorithm.toUpperCase());
            }

            return true;
        }

        public getSchedulingAlgorithm(): string {
            return this.schedulingAlgorithm;
        }
    }
}
