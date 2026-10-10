import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import Sidebar from '../components/Sidebar'; // Adjusted import path
import './LogFlight.css';

// Function to convert date to yyyy-MM-dd format
const formatDate = (date) => {
  const d = new Date(date);
  let month = '' + (d.getMonth() + 1);
  let day = '' + d.getDate();
  const year = d.getFullYear();

  if (month.length < 2) month = '0' + month;
  if (day.length < 2) day = '0' + day;

  return [year, month, day].join('-');
};

const getCurrentDate = () => {
  const today = new Date();
  return formatDate(today);
};

const LogFlight = ({ flightLogs, setFlightLogs }) => {
  const [date, setDate] = useState('');
  const [aircraftType, setAircraftType] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [arrivalTime, setArrivalTime] = useState('');
  const [whereFrom, setWhereFrom] = useState('');
  const [destination, setDestination] = useState('');
  const [landingType, setLandingType] = useState('');
  const [notes, setNotes] = useState('');

  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    if (id) {
      const selectedLog = flightLogs.find(log => log._id === id);
      if (selectedLog) {
        setDate(formatDate(selectedLog.date));
        setAircraftType(selectedLog.aircraftType);
        setDepartureTime(selectedLog.departureTime);
        setArrivalTime(selectedLog.arrivalTime);
        setWhereFrom(selectedLog.whereFrom);
        setDestination(selectedLog.destination);
        setLandingType(selectedLog.landingType);
        setNotes(selectedLog.notes);
      }
    }
  }, [id, flightLogs]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const newLog = {
        date,
        aircraftType,
        departureTime,
        arrivalTime,
        whereFrom,
        destination,
        landingType,
        notes,
        userId: JSON.parse(localStorage.getItem('user')).user._id, // Ensure this is correct
      };

      if (id) {
        // Update existing log
        const response = await axios.put(`http://localhost:5000/api/flights/${id}`, newLog);
        setFlightLogs((prevLogs) =>
          prevLogs.map((log) => (log._id === id ? response.data : log))
        );
      } else {
        // Create new log
        const response = await axios.post('http://localhost:5000/api/flights', newLog);
        setFlightLogs((prevLogs) => [...prevLogs, response.data]);
      }

      navigate('/dashboard');
    } catch (error) {
      console.error('Failed to save flight log:', error);
    }
  };

  return (
    <div className="log-flight-page">
      <Sidebar />
      <div className="log-flight-content">
        <div className="log-flight-form">
          <h2>{id ? 'Edit Flight Log' : 'Log New Flight'}</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              min={getCurrentDate()} // Restrict to current and future dates
            />
            <input
              type="text"
              list="aircraftTypeList"
              placeholder="Aircraft Type"
              value={aircraftType}
              onChange={(e) => setAircraftType(e.target.value)}
              required
            />
            <datalist id="aircraftTypeList">
              <option value="Boeing 737" />
              <option value="Airbus A320" />
              <option value="Cessna 172" />
              <option value="Piper PA-28" />
              <option value="Boeing 747" />
              <option value="Airbus A380" />
              <option value="Embraer 190" />
              <option value="Bombardier CRJ200" />
              <option value="De Havilland DHC-8" />
              <option value="Beechcraft King Air" />
              {/* Add more options as needed */}
            </datalist>
            <input
              type="time"
              placeholder="Departure Time"
              value={departureTime}
              onChange={(e) => setDepartureTime(e.target.value)}
              required
            />
            <input
              type="time"
              placeholder="Arrival Time"
              value={arrivalTime}
              onChange={(e) => setArrivalTime(e.target.value)}
              required
            />
            <input
              type="text"
              list="whereFromList"
              placeholder="Where From"
              value={whereFrom}
              onChange={(e) => setWhereFrom(e.target.value)}
              required
            />
            <datalist id="whereFromList">
              <option value="Nairobi (NBO)" />
              <option value="Mombasa (MBA)" />
              <option value="Kisumu (KIS)" />
              <option value="Eldoret (EDL)" />
              <option value="Malindi (MYD)" />
              <option value="Lamu (LAU)" />
              <option value="Ukunda (UKA)" />
              <option value="Nanyuki (NYK)" />
              <option value="Wilson (WIL)" />
              {/* Add more options as needed */}
            </datalist>
            <input
              type="text"
              list="destinationList"
              placeholder="Destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              required
            />
            <datalist id="destinationList">
              <option value="Nairobi (NBO)" />
              <option value="Mombasa (MBA)" />
              <option value="Kisumu (KIS)" />
              <option value="Eldoret (EDL)" />
              <option value="Malindi (MYD)" />
              <option value="Lamu (LAU)" />
              <option value="Ukunda (UKA)" />
              <option value="Nanyuki (NYK)" />
              <option value="Wilson (WIL)" />
              {/* Add more options as needed */}
            </datalist>
            <input
              type="text"
              list="landingTypeList"
              placeholder="Landing Type"
              value={landingType}
              onChange={(e) => setLandingType(e.target.value)}
              required
            />
            <datalist id="landingTypeList">
              <option value="Soft Landing" />
              <option value="Hard Landing" />
              <option value="Crosswind Landing" />
              <option value="Instrument Landing" />
              <option value="Visual Landing" />
              {/* Add more options as needed */}
            </datalist>
            <textarea
              placeholder="Notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            ></textarea>
            <button type="submit">{id ? 'Update Flight Log' : 'Save Flight Log'}</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LogFlight;
