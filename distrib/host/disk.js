/* ------------
     Disk.ts

     Simulates physical disk hardware for ClynchOS.
     ------------ */
var TSOS;
(function (TSOS) {
    class Disk {
        storagePrefix = "ClynchOS.disk.";
        tracks = 4;
        sectors = 8;
        blocks = 8;
        blockSize = 64;
        metadataSize = 4;
        isAvailable = false;
        constructor() {
        }
        init() {
            try {
                var testKey = this.storagePrefix + "test";
                sessionStorage.setItem(testKey, "test");
                sessionStorage.removeItem(testKey);
                this.isAvailable = true;
            }
            catch (error) {
                this.isAvailable = false;
                console.error("Disk initialization failed:", error);
            }
        }
        // Convert track, sector, and block to a TSB address.
        getTSB(track, sector, block) {
            if (track < 0 || track >= this.tracks ||
                sector < 0 || sector >= this.sectors ||
                block < 0 || block >= this.blocks ||
                !Number.isInteger(track) ||
                !Number.isInteger(sector) ||
                !Number.isInteger(block)) {
                return null;
            }
            return track + ":" + sector + ":" + block;
        }
        // Check whether a TSB address is valid.
        isValidTSB(address) {
            if (!address) {
                return false;
            }
            var parts = address.split(":");
            if (parts.length !== 3) {
                return false;
            }
            for (var i = 0; i < parts.length; i++) {
                if (!/^\d+$/.test(parts[i])) {
                    return false;
                }
            }
            return this.getTSB(Number(parts[0]), Number(parts[1]), Number(parts[2])) === address;
        }
        // Get every physical disk block address.
        getAllBlocks() {
            var addresses = [];
            for (var t = 0; t < this.tracks; t++) {
                for (var s = 0; s < this.sectors; s++) {
                    for (var b = 0; b < this.blocks; b++) {
                        addresses.push(this.getTSB(t, s, b));
                    }
                }
            }
            return addresses;
        }
        // Track 0 holds the directory and disk metadata.
        getDirectoryBlocks() {
            var addresses = [];
            for (var s = 0; s < this.sectors; s++) {
                for (var b = 0; b < this.blocks; b++) {
                    var address = this.getTSB(0, s, b);
                    if (address !== "0:0:0") {
                        addresses.push(address);
                    }
                }
            }
            return addresses;
        }
        // Tracks 1 through 3 hold file and swap data.
        getDataBlocks() {
            var addresses = [];
            for (var t = 1; t < this.tracks; t++) {
                for (var s = 0; s < this.sectors; s++) {
                    for (var b = 0; b < this.blocks; b++) {
                        addresses.push(this.getTSB(t, s, b));
                    }
                }
            }
            return addresses;
        }
        getDataSize() {
            return this.blockSize - this.metadataSize;
        }
        // Read a raw disk block.
        readBlock(address) {
            if (!this.isAvailable || !this.isValidTSB(address)) {
                return null;
            }
            try {
                return sessionStorage.getItem(this.storagePrefix + address);
            }
            catch (error) {
                return null;
            }
        }
        // Write data to a raw disk block.
        writeBlock(address, data) {
            if (!this.isAvailable || !this.isValidTSB(address)) {
                return false;
            }
            if (typeof data !== "string") {
                return false;
            }
            try {
                sessionStorage.setItem(this.storagePrefix + address, data);
                return true;
            }
            catch (error) {
                return false;
            }
        }
        // Remove a raw disk block.
        clearBlock(address) {
            if (!this.isAvailable || !this.isValidTSB(address)) {
                return false;
            }
            try {
                sessionStorage.removeItem(this.storagePrefix + address);
                return true;
            }
            catch (error) {
                return false;
            }
        }
        // Create an unused 64-character block.
        createEmptyBlock() {
            var data = "";
            for (var i = 0; i < this.getDataSize(); i++) {
                data += "0";
            }
            return "0---" + data;
        }
        // Initialize every physical block on the disk.
        format() {
            if (!this.isAvailable) {
                return false;
            }
            try {
                sessionStorage.removeItem(this.storagePrefix + "formatted");
                var addresses = this.getAllBlocks();
                var emptyBlock = this.createEmptyBlock();
                for (var i = 0; i < addresses.length; i++) {
                    if (!this.writeBlock(addresses[i], emptyBlock)) {
                        return false;
                    }
                }
                // Reserve the master block.
                if (!this.writeBlock("0:0:0", "1---" + emptyBlock.substring(4))) {
                    return false;
                }
                sessionStorage.setItem(this.storagePrefix + "formatted", "true");
                return true;
            }
            catch (error) {
                console.error("Disk formatting failed:", error);
                return false;
            }
        }
        // Check whether the file system has been formatted.
        isFormatted() {
            if (!this.isAvailable) {
                return false;
            }
            try {
                return sessionStorage.getItem(this.storagePrefix + "formatted") === "true";
            }
            catch (error) {
                return false;
            }
        }
    }
    TSOS.Disk = Disk;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=disk.js.map