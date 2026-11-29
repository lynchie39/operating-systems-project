/* ------------
     CpuScheduler.ts

     CPU scheduling for ClynchOS.
     Supports Round Robin, First-Come First-Served,
     and non-preemptive Priority scheduling.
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
        // FCFS and Priority let the currently running process finish.
        public shouldContextSwitch(): boolean {

            if (this.schedulingAlgorithm !== "rr") {
                return false;
            }

            if (_ReadyQueue == null || _ReadyQueue.getSize() === 0) {
                return false;
            }

            return this.cycleCount >= this.quantum;
        }

        // Order waiting processes by priority before dispatching.
        // Lower numeric priority values run first. Equal priorities
        // retain their original Ready Queue order.
        public orderReadyQueue(): void {

            if (this.schedulingAlgorithm !== "priority" || _ReadyQueue == null) {
                return;
            }

            var processes: PCB[] = [];

            while (_ReadyQueue.getSize() > 0) {
                processes.push(_ReadyQueue.dequeue());
            }

            processes.sort(function (a: PCB, b: PCB): number {
                var priorityA = (<any>a).priority;
                var priorityB = (<any>b).priority;

                if (typeof priorityA !== "number") {
                    priorityA = 10;
                }
                if (typeof priorityB !== "number") {
                    priorityB = 10;
                }

                return priorityA - priorityB;
            });

            for (var i = 0; i < processes.length; i++) {
                _ReadyQueue.enqueue(processes[i]);
            }

            if (_Kernel != null) {
                _Kernel.krnTrace("Ready Queue ordered by process priority");
            }
        }

        // Select a scheduling algorithm. Shell commands will be added in #68.
        public setSchedulingAlgorithm(algorithm: string): boolean {

            if (algorithm !== "rr" &&
                algorithm !== "fcfs" &&
                algorithm !== "priority") {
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
