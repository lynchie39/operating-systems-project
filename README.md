# ClynchOS

A browser-based operating system simulator developed in TypeScript for the Operating Systems course (CMPT 424) at Marist University.

## Overview

ClynchOS simulates the fundamental components of a modern operating system, including CPU execution, process management, memory management, scheduling, interrupt handling, and disk-based file systems.

The project provides an interactive command-line interface and real-time visualization of operating system behavior directly within a web browser.

## Features

### Command-Line Interface
- Custom shell commands
- Keyboard interrupt handling
- Command history and console scrolling
- Command aliases and quoted argument support
- System status messages and taskbar

### Process Management
- Process Control Blocks (PCBs)
- Process creation, execution, and termination
- Ready queue management
- Context switching
- Process turnaround and wait time tracking

### CPU Scheduling
- Round Robin (RR)
- First-Come, First-Served (FCFS)
- Non-preemptive Priority Scheduling
- Configurable scheduling algorithms and time quantum

### Memory Management
- Simulated physical memory
- Memory access and management
- Process location tracking
- Disk swapping
- Support for four or more concurrent processes through swapping

### File System
- Simulated disk hardware and device driver
- File creation, reading, writing, and deletion
- File copying and renaming
- Hard links
- Full and quick disk formatting
- File recovery and disk defragmentation
- Real-time disk visualization

## Technologies Used

- TypeScript
- JavaScript
- HTML5
- CSS
- Node.js
- Git and GitHub
- Visual Studio Code

## Getting Started

1. Clone the repository.
2. Open the project directory in a terminal.
3. Install dependencies using `npm install`.
4. Compile the TypeScript source using `npx tsc`.
5. Open `index.html` in a web browser.
6. Start the operating system and enter `help` to view available commands.

## Key Learning Outcomes

Through this project, I gained hands-on experience with:

- Operating system architecture
- Low-level system design
- Event-driven programming
- CPU scheduling algorithms
- Memory allocation and process swapping
- File system architecture
- Technical debugging and testing
- Version control and incremental software development

## Acknowledgments

This project was developed using the browser-based operating system starter framework originally created by Alan Labouseur, with contributions from Bob Nisco and Rebecca Murphy.

My work focused on extending the provided framework by implementing operating system functionality throughout the semester.

[Operating Systems Course](https://www.labouseur.com/courses/os/)

## Author

**Christopher Lynch**

Computer Science | Software Development | Cybersecurity

Marist University — Class of 2027
