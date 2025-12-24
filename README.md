# DICOM Anonymizer

This is a script to anonymize DICOM files. It reads DICOM files from a specified input directory, removes or blanks out sensitive patient information based on a predefined list of DICOM tags, and saves the anonymized files to an output directory.

## Features

- Anonymizes patient-specific data (Name, ID, Birth Date, etc.).
- Removes private tags to enhance anonymization.
- Processes files recursively through subdirectories.
- Preserves the original directory structure in the output folder.

## Directory Structure

```
.
├── IMAGES/
│   └── (Place your DICOM files here)
├── ANONYMIZED_IMAGES/
│   └── (Anonymized files will be saved here)
├── index.ts
└── ...
```

- **`IMAGES/`**: The input directory. Place all DICOM files and folders you want to anonymize here.
- **`ANONYMIZED_IMAGES/`**: The output directory. The script will automatically create this folder and save the anonymized files here, maintaining the original folder structure.

---

## Local Execution

### Requirements

- [Node.js](https://nodejs.org/) (v18 or later recommended)
- [Yarn](https://yarnpkg.com/)

### 1. Setup

Install the necessary dependencies:

```bash
yarn install
```

### 2. Usage

1.  Place the DICOM files you want to process into the `IMAGES` directory.
2.  Run the anonymization script:

```bash
yarn start
```

3.  The anonymized files will be available in the `ANONYMIZED_IMAGES` directory.

---

## Docker Execution

If you prefer using Docker, you can build an image and run the script in a container.

### 1. Build the Docker Image

```bash
docker build -t dicom-anonymizer .
```

### 2. Run the Container

This command mounts the local `IMAGES` and `ANONYMIZED_IMAGES` directories to the container, allowing the script to access the input files and save the output directly to your host machine.

```bash
docker run --rm \
  -v "$(pwd)/IMAGES:/app/IMAGES" \
  -v "$(pwd)/ANONYMIZED_IMAGES:/app/ANONYMIZED_IMAGES" \
  dicom-anonymizer
```

The anonymized files will appear in the `ANONYMIZED_IMAGES` directory on your local machine.
