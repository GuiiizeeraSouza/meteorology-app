'use client';

import { useState, useEffect } from 'react';

interface WeatherData {
  temperature: number;
  weatherCode: number;
  windSpeed: number;
  humidity: number;
  location: string;
}

export default function Home() {
  const [location, setLocation] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{ latitude: number, longitude: number, name: string, country: string } | null>(null);
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedTimezone, setSelectedTimezone] = useState('America/Sao_Paulo');
  const [selectedClockTimezone, setSelectedClockTimezone] = useState('America/Sao_Paulo');

  useEffect(() => {
    setMounted(true);
  }, []);

  // Atualizar relógio e calendário a cada segundo
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      setCurrentDate(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const getWeatherIcon = (code: number) => {
    // Códigos WMO Weather interpretation
    if (code === 0) return '☀️'; // Céu limpo
    if (code <= 3) return '⛅'; // Parcialmente nublado
    if (code <= 48) return '🌫️'; // Névoa
    if (code <= 57) return '🌧️'; // Garoa
    if (code <= 67) return '🌧️'; // Chuva
    if (code <= 77) return '❄️'; // Neve
    if (code <= 82) return '🌧️'; // Chuva forte
    if (code <= 86) return '🌨️'; // Neve forte
    if (code <= 99) return '⛈️'; // Tempestade
    return '🌤️';
  };

  const getWeatherDescription = (code: number) => {
    if (code === 0) return 'Céu limpo';
    if (code <= 3) return 'Parcialmente nublado';
    if (code <= 48) return 'Névoa';
    if (code <= 57) return 'Garoa';
    if (code <= 67) return 'Chuva';
    if (code <= 77) return 'Neve';
    if (code <= 82) return 'Chuva forte';
    if (code <= 86) return 'Neve forte';
    if (code <= 99) return 'Tempestade';
    return 'Nublado';
  };

  const getWeatherAnimation = (code: number) => {
    if (code === 0) return 'sunny';
    if (code <= 3) return 'cloudy';
    if (code <= 48) return 'foggy';
    if (code <= 67) return 'rainy';
    if (code <= 77) return 'snowy';
    if (code <= 86) return 'snowy';
    if (code <= 99) return 'stormy';
    return 'cloudy';
  };

  const renderWeatherBackground = (code: number) => {
    const animation = getWeatherAnimation(code);

    // Prevent hydration mismatch by only rendering video on client
    if (!mounted) {
      return <div className="weather-bg"></div>;
    }

    if (animation === 'sunny') {
      return (
        <div className="weather-bg sunny-bg">
          <div className="sun"></div>
          {[...Array(20)].map((_, i) => (
            <div key={i} className="sun-ray" style={{ transform: `rotate(${i * 18}deg)` }}></div>
          ))}
        </div>
      );
    }

    if (animation === 'rainy') {
      return (
        <div className="weather-bg rainy-bg">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="raindrop"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${0.5 + Math.random() * 0.5}s`
              }}
            ></div>
          ))}
        </div>
      );
    }

    if (animation === 'snowy') {
      return (
        <div className="weather-bg snowy-bg">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="snowflake"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${3 + Math.random() * 2}s`,
                fontSize: `${10 + Math.random() * 10}px`
              }}
            >❄️</div>
          ))}
        </div>
      );
    }

    if (animation === 'stormy') {
      return (
        <div className="weather-bg stormy-bg">
          <div className="lightning"></div>
          {[...Array(40)].map((_, i) => (
            <div
              key={i}
              className="raindrop heavy"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 1.5}s`,
                animationDuration: `${0.3 + Math.random() * 0.3}s`
              }}
            ></div>
          ))}
        </div>
      );
    }

    if (animation === 'cloudy') {
      return (
        <div className="weather-bg cloudy-bg">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="cloud"
              style={{
                top: `${10 + i * 15}%`,
                animationDelay: `${i * 2}s`,
                animationDuration: `${20 + i * 5}s`
              }}
            ></div>
          ))}
        </div>
      );
    }

    if (animation === 'foggy') {
      return (
        <div className="weather-bg foggy-bg">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="fog-layer"
              style={{
                animationDelay: `${i * 3}s`,
                opacity: 0.3 + (i * 0.1)
              }}
            ></div>
          ))}
        </div>
      );
    }

    return null;
  };

  const fetchSuggestions = async (query: string) => {
    if (query.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=pt&format=json`
      );
      const data = await response.json();

      if (data.results) {
        setSuggestions(data.results);
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } catch (err) {
      setSuggestions([]);
    }
  };

  const handleLocationChange = (value: string) => {
    setLocation(value);
    fetchSuggestions(value);
  };

  const selectSuggestion = (suggestion: any) => {
    const locationName = `${suggestion.name}${suggestion.admin1 ? ', ' + suggestion.admin1 : ''}${suggestion.country ? ', ' + suggestion.country : ''}`;
    setLocation(locationName);
    setSelectedLocation({
      latitude: suggestion.latitude,
      longitude: suggestion.longitude,
      name: suggestion.name,
      country: suggestion.country
    });
    setShowSuggestions(false);
    setSuggestions([]);
  };

  const searchWeather = async () => {
    if (!location.trim()) {
      setError('Por favor, insira um local');
      return;
    }

    setLoading(true);
    setError('');

    try {
      let latitude, longitude, name, country;

      // Se já temos uma localização selecionada, usar suas coordenadas
      if (selectedLocation) {
        latitude = selectedLocation.latitude;
        longitude = selectedLocation.longitude;
        name = selectedLocation.name;
        country = selectedLocation.country;
      } else {
        // Caso contrário, fazer geocoding
        const geoResponse = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=pt&format=json`
        );
        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
          setError('Local não encontrado. Use as sugestões do autocomplete.');
          setLoading(false);
          return;
        }

        const result = geoData.results[0];
        latitude = result.latitude;
        longitude = result.longitude;
        name = result.name;
        country = result.country;
      }

      // Buscar dados meteorológicos
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`
      );
      const weatherData = await weatherResponse.json();

      setWeather({
        temperature: Math.round(weatherData.current.temperature_2m),
        weatherCode: weatherData.current.weather_code,
        windSpeed: Math.round(weatherData.current.wind_speed_10m),
        humidity: weatherData.current.relative_humidity_2m,
        location: `${name}, ${country}`,
      });
    } catch (err) {
      setError('Erro ao buscar dados meteorológicos');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      searchWeather();
    }
  };

  const getDateInTimezone = (timezone: string) => {
    return new Date(currentDate.toLocaleString('en-US', { timeZone: timezone }));
  };

  const getTimeInTimezone = (timezone: string) => {
    return new Date(currentTime.toLocaleString('en-US', { timeZone: timezone }));
  };

  const timezones = [
    { value: 'America/Sao_Paulo', label: 'São Paulo (BRT)' },
    { value: 'America/New_York', label: 'Nova York (EST)' },
    { value: 'America/Los_Angeles', label: 'Los Angeles (PST)' },
    { value: 'Europe/London', label: 'Londres (GMT)' },
    { value: 'Europe/Paris', label: 'Paris (CET)' },
    { value: 'Asia/Tokyo', label: 'Tóquio (JST)' },
    { value: 'Asia/Dubai', label: 'Dubai (GST)' },
    { value: 'Australia/Sydney', label: 'Sydney (AEDT)' },
    { value: 'Pacific/Auckland', label: 'Auckland (NZDT)' },
    { value: 'UTC', label: 'UTC' },
  ];

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-400 via-blue-300 to-cyan-300 p-8">
      <div className="w-full max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: Clima */}
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden hover:shadow-3xl transition-shadow">
            <div className="flex flex-col min-h-[600px]">
              {/* Visualização do clima */}
              <div className="relative p-6 flex-1 flex flex-col items-center justify-center text-white" style={{
                background: weather ? 'transparent' : 'linear-gradient(to bottom right, rgb(59, 130, 246), rgb(37, 99, 235))',
                overflow: 'hidden'
              }}>
                {/* Plano de fundo animado */}
                {weather && renderWeatherBackground(weather.weatherCode)}

                {/* Conteúdo principal */}
                <div className="relative z-20">
                  {weather ? (
                    <div className="text-center animate-fade-in">
                      <div className="text-7xl mb-4 animate-weather-icon">
                        {getWeatherIcon(weather.weatherCode)}
                      </div>
                      <h2 className="text-4xl font-bold mb-2 animate-pulse-temp">{weather.temperature}°C</h2>
                      <p className="text-xl mb-4 opacity-90">
                        {getWeatherDescription(weather.weatherCode)}
                      </p>
                      <div className="space-y-2 text-sm backdrop-blur-sm bg-white/10 rounded-xl p-3">
                        <p className="flex items-center justify-center gap-2">
                          <span className="animate-wind">💨</span> {weather.windSpeed} km/h
                        </p>
                        <p className="flex items-center justify-center gap-2">
                          <span className="animate-drop">💧</span> {weather.humidity}%
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center">
                      <div className="text-8xl mb-4 animate-spin-slow">🌍</div>
                      <p className="text-lg opacity-80">Pesquise um local</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Busca e informações */}
              <div className="p-6 bg-white">
                <h1 className="text-2xl font-bold text-gray-800 mb-4">
                  Previsão do Tempo
                </h1>

                {weather && (
                  <p className="text-sm text-gray-600 mb-4">📍 {weather.location}</p>
                )}

                <div className="space-y-3">
                  <div className="relative">
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => handleLocationChange(e.target.value)}
                      onKeyPress={handleKeyPress}
                      onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                      placeholder="Ex: São Paulo, Brasil"
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-gray-800 text-sm transition-colors"
                    />

                    {/* Sugestões do autocomplete */}
                    {showSuggestions && suggestions.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white border-2 border-gray-300 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                        {suggestions.map((suggestion, index) => (
                          <div
                            key={index}
                            onClick={() => selectSuggestion(suggestion)}
                            className="px-3 py-2 hover:bg-blue-50 cursor-pointer border-b last:border-b-0 transition-colors"
                          >
                            <div className="font-medium text-gray-800 text-sm">
                              {suggestion.name}
                            </div>
                            <div className="text-xs text-gray-600">
                              {suggestion.admin1 && `${suggestion.admin1}, `}
                              {suggestion.country}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={searchWeather}
                    disabled={loading}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed text-sm"
                  >
                    {loading ? 'Buscando...' : 'Buscar Clima'}
                  </button>

                  {error && (
                    <div className="p-2 bg-red-100 border border-red-400 text-red-700 rounded-lg text-xs">
                      {error}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Relógio */}
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden hover:shadow-3xl transition-shadow">
            <div className="flex flex-col min-h-[600px]">
              {/* Visualização do relógio */}
              <div className="relative p-6 flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-purple-500 to-indigo-600 text-white overflow-hidden">
                <div className="relative z-10 text-center">
                  <div className="text-7xl mb-6">🕐</div>
                  <div className="text-5xl font-bold mb-3 tabular-nums">
                    {getTimeInTimezone(selectedClockTimezone).toLocaleTimeString('pt-BR', { timeZone: selectedClockTimezone })}
                  </div>
                  <div className="text-sm opacity-90">
                    {getTimeInTimezone(selectedClockTimezone).toLocaleDateString('pt-BR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      timeZone: selectedClockTimezone
                    })}
                  </div>
                </div>
              </div>

              {/* Informações do relógio */}
              <div className="p-6 bg-white">
                <h1 className="text-2xl font-bold text-gray-800 mb-4">
                  Relógio Mundial
                </h1>

                <div className="space-y-4">
                  <div className="relative">
                    <label className="block text-xs font-medium text-gray-700 mb-2">
                      Fuso Horário:
                    </label>
                    <select
                      value={selectedClockTimezone}
                      onChange={(e) => setSelectedClockTimezone(e.target.value)}
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-purple-500 text-gray-800 text-sm transition-colors bg-white"
                    >
                      {timezones.map((tz) => (
                        <option key={tz.value} value={tz.value}>
                          {tz.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Horas</p>
                      <p className="text-xl font-bold text-blue-600">
                        {getTimeInTimezone(selectedClockTimezone).getHours().toString().padStart(2, '0')}
                      </p>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Minutos</p>
                      <p className="text-xl font-bold text-purple-600">
                        {getTimeInTimezone(selectedClockTimezone).getMinutes().toString().padStart(2, '0')}
                      </p>
                    </div>
                    <div className="text-center p-3 bg-indigo-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Segundos</p>
                      <p className="text-xl font-bold text-indigo-600">
                        {getTimeInTimezone(selectedClockTimezone).getSeconds().toString().padStart(2, '0')}
                      </p>
                    </div>
                  </div>

                  <div className="p-3 bg-gray-50 rounded-xl">
                    <p className="text-xs text-gray-600 mb-1">Fuso Horário</p>
                    <p className="text-sm font-semibold text-gray-800">
                      {selectedClockTimezone}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Calendário */}
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden hover:shadow-3xl transition-shadow">
            <div className="flex flex-col min-h-[600px]">
              {/* Visualização do calendário */}
              <div className="relative p-6 flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-green-500 to-teal-600 text-white overflow-hidden">
                <div className="relative z-10 text-center">
                  <div className="text-7xl mb-6">📅</div>
                  <div className="text-7xl font-bold mb-2">
                    {getDateInTimezone(selectedTimezone).getDate()}
                  </div>
                  <div className="text-2xl mb-3 opacity-90 capitalize">
                    {getDateInTimezone(selectedTimezone).toLocaleDateString('pt-BR', { month: 'long', timeZone: selectedTimezone })}
                  </div>
                  <div className="text-4xl font-semibold">
                    {getDateInTimezone(selectedTimezone).getFullYear()}
                  </div>
                </div>
              </div>

              {/* Informações do calendário */}
              <div className="p-6 bg-white">
                <h1 className="text-2xl font-bold text-gray-800 mb-4">
                  Calendário
                </h1>

                <div className="space-y-4">
                  <div className="relative">
                    <label className="block text-xs font-medium text-gray-700 mb-2">
                      Fuso Horário:
                    </label>
                    <select
                      value={selectedTimezone}
                      onChange={(e) => setSelectedTimezone(e.target.value)}
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-green-500 text-gray-800 text-sm transition-colors bg-white"
                    >
                      {timezones.map((tz) => (
                        <option key={tz.value} value={tz.value}>
                          {tz.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="p-3 bg-gradient-to-r from-green-50 to-teal-50 rounded-xl">
                    <p className="text-xs text-gray-600 mb-1">Dia da Semana</p>
                    <p className="text-sm font-bold text-gray-800 capitalize">
                      {getDateInTimezone(selectedTimezone).toLocaleDateString('pt-BR', { weekday: 'long', timeZone: selectedTimezone })}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Dia</p>
                      <p className="text-xl font-bold text-blue-600">
                        {getDateInTimezone(selectedTimezone).getDate()}
                      </p>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Mês</p>
                      <p className="text-xl font-bold text-purple-600">
                        {getDateInTimezone(selectedTimezone).getMonth() + 1}
                      </p>
                    </div>
                    <div className="text-center p-3 bg-indigo-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Ano</p>
                      <p className="text-xl font-bold text-indigo-600">
                        {getDateInTimezone(selectedTimezone).getFullYear()}
                      </p>
                    </div>
                  </div>

                  <div className="p-3 bg-gray-50 rounded-xl">
                    <p className="text-xs text-gray-600 mb-1">Dia do Ano</p>
                    <p className="text-lg font-semibold text-gray-800">
                      {Math.floor((getDateInTimezone(selectedTimezone).getTime() - new Date(getDateInTimezone(selectedTimezone).getFullYear(), 0, 0).getTime()) / 86400000)} de 365
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

