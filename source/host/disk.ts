
/* ------------
     Disk.ts

     Simulates physical disk hardware for ClynchOS.
     ------------ */

module TSOS {

    export class Disk {

        private storagePrefix: string = "ClynchOS.disk.";
        public isAvailable: boolean = false;

        constructor() {
        }

        public init(): void {

            try {
                var testKey = this.storagePrefix + "test";

                sessionStorage.setItem(testKey, "test");
                sessionStorage.removeItem(testKey);

                this.isAvailable = true;

            } catch (error) {

                this.isAvailable = false;
                console.error("Disk initialization failed:", error);
            }
        }

        // Read a raw disk block.
        public readBlock(address: string): string {

            if (!this.isAvailable) {
                return null;
            }

            try {
                return sessionStorage.getItem(
                    this.storagePrefix + address
                );
            } catch (error) {
                return null;
            }
        }

        // Write data to a raw disk block.
        public writeBlock(address: string, data: string): boolean {

            if (!this.isAvailable) {
                return false;
            }

            try {
                sessionStorage.setItem(
                    this.storagePrefix + address,
                    data
                );

                return true;

            } catch (error) {
                return false;
            }
        }

        // Remove a raw disk block.
        public clearBlock(address: string): boolean {

            if (!this.isAvailable) {
                return false;
            }

            try {
                sessionStorage.removeItem(
                    this.storagePrefix + address
                );

                return true;

            } catch (error) {
                return false;
            }
        }

        // Check whether the file system has been formatted.
        public isFormatted(): boolean {

            return this.readBlock("formatted") === "true";
        }
    }
}
