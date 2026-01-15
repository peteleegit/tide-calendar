import { CalendarProvider } from "./context/CalendarContext";
import { Calendar } from "./components/calendar/Calendar";
import "./App.css";

function App() {
  return (
    <CalendarProvider>
      <Calendar />
    </CalendarProvider>
  );
}

export default App;
