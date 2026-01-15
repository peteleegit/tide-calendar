import { useRef, useCallback, useState, useEffect } from "react";
import html2canvas from "html2canvas";
import { CalendarHeader } from "./CalendarHeader";
import { CalendarGrid } from "./CalendarGrid";
import { PrintableCalendar } from "./PrintableCalendar";
import { useCalendarContext } from "../../context/CalendarContext";
import { getLocationImageUrl, preloadImage } from "../../utils/locationImage";
import "./Calendar.css";

export function Calendar() {
  const printRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [bannerImageUrl, setBannerImageUrl] = useState<string | null>(null);
  const { selectedStation, selectedMonth, selectedYear } = useCalendarContext();

  const handleExport = useCallback(() => {
    if (!selectedStation) return;
    setIsExporting(true);
  }, [selectedStation]);

  // Perform the actual export after the printable component renders
  useEffect(() => {
    if (!isExporting) return;

    const doExport = async () => {
      try {
        // Fetch location banner image
        if (selectedStation) {
          const imageUrl = await getLocationImageUrl(selectedStation.name);
          if (imageUrl) {
            setBannerImageUrl(imageUrl);
            // Preload the image to ensure it's ready
            await preloadImage(imageUrl).catch(() => {
              // If preload fails, continue without the banner
            });
          }
        }

        // Wait for the printable component to render and ref to be attached
        let attempts = 0;
        while (!printRef.current && attempts < 20) {
          await new Promise((resolve) => setTimeout(resolve, 50));
          attempts++;
        }

        if (!printRef.current) {
          throw new Error("Failed to render printable calendar");
        }

        // Additional delay to ensure all content (including images) is rendered
        await new Promise((resolve) => setTimeout(resolve, 300));

        const canvas = await html2canvas(printRef.current, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: "#ffffff",
          width: printRef.current.scrollWidth,
          height: printRef.current.scrollHeight,
        });

        const link = document.createElement("a");
        const monthNames = [
          "January", "February", "March", "April", "May", "June",
          "July", "August", "September", "October", "November", "December"
        ];
        const fileName = `tide-calendar-${selectedStation!.name.replace(/[^a-z0-9]/gi, "-")}-${monthNames[selectedMonth]}-${selectedYear}.png`;
        link.download = fileName;
        link.href = canvas.toDataURL("image/png");
        link.click();
      } catch (error) {
        console.error("Failed to export calendar:", error);
        alert("Failed to export calendar. Please try again.");
      } finally {
        setIsExporting(false);
        setBannerImageUrl(null);
      }
    };

    doExport();
  }, [isExporting, selectedStation, selectedMonth, selectedYear]);

  return (
    <div className="calendar-container">
      <CalendarHeader onExport={handleExport} isExporting={isExporting} />
      <CalendarGrid />

      {/* Hidden printable version for export */}
      {isExporting && (
        <div className="print-container">
          <PrintableCalendar ref={printRef} bannerImageUrl={bannerImageUrl} />
        </div>
      )}
    </div>
  );
}
