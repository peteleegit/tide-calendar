# Tide Calendar

A beautiful, interactive tide calendar web application that displays tide predictions, sunrise/sunset times, and moon phases for locations across the United States.

## Features

- **Location Search**: Search for any coastal location to find the nearest NOAA tide station
- **Tide Graphs**: Visual tide curves for each day showing water levels throughout the day
- **High/Low Tides**: Detailed times and heights for high and low tides
- **Sunrise/Sunset Markers**: Orange and red lines on tide graphs showing sunrise and sunset times
- **Moon Phases**: Display of significant moon phases (new moon, first quarter, full moon, last quarter)
- **Export to Image**: Download a printable PNG image of any month's calendar with a scenic banner
- **Responsive Design**: Works on desktop and mobile devices

## Technologies

- React 18
- TypeScript
- Vite
- SunCalc (for astronomical calculations)
- NOAA Tides & Currents API
- html2canvas (for image export)

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/tide-calendar.git
   cd tide-calendar
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open http://localhost:5173 in your browser

### Building for Production

```bash
npm run build
```

The production files will be in the `dist` folder.

## Usage

1. Enter a location (e.g., "Seattle, WA" or "Santa Monica") in the search box
2. The app will find the nearest NOAA tide station and display tide data
3. Use the arrow buttons to navigate between months
4. Click "Export Image" to download a printable calendar image

## Data Sources

- **Tide Data**: [NOAA Tides & Currents](https://tidesandcurrents.noaa.gov/)
- **Astronomical Data**: Calculated using [SunCalc](https://github.com/mourner/suncalc)
- **Banner Images**: [Lorem Picsum](https://picsum.photos/)

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
