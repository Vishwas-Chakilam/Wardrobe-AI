export interface WeatherInfo {
  temperature: number;
  condition: string; // e.g. "Warm", "Cold", "Rainy"
  city: string; // For geolocation, reverse geocoding is hard without API key. Open-Meteo doesn't give city by default unless we use geocoding API. We can just say "Local Weather"
}

export async function fetchLocalWeather(): Promise<WeatherInfo | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }

    const timeout = setTimeout(() => {
      console.warn("Geolocation request timed out");
      resolve(null);
    }, 5000);
    
    navigator.geolocation.getCurrentPosition(async (position) => {
      clearTimeout(timeout);
      try {
        const { latitude, longitude } = position.coords;
        // Fetch weather from open-meteo
        // The WMO weather interpretation codes can be mapped to our conditions
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
        const data = await res.json();
        
        if (data && data.current_weather) {
          const temp = data.current_weather.temperature;
          const wmo = data.current_weather.weathercode;
          
          let condition = "Warm";
          if (wmo >= 50 && wmo <= 69) condition = "Rainy";
          else if (wmo >= 70 && wmo <= 79) condition = "Cold"; // Snow
          else if (temp < 15) condition = "Cold";
          else if (temp >= 15 && temp < 25) condition = "Cool";
          else if (temp >= 25 && temp < 32) condition = "Warm";
          else if (temp >= 32) condition = "Hot";

          let cityName = "Local";
          try {
            const geoRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
            const geoData = await geoRes.json();
            if (geoData.city) {
              cityName = geoData.city;
            } else if (geoData.locality) {
              cityName = geoData.locality;
            }
          } catch (e) {
            console.error("Reverse geocoding failed", e);
          }

          resolve({
            temperature: temp,
            condition,
            city: cityName
          });
        } else {
          resolve(null);
        }
      } catch (err) {
        console.error("Weather fetch failed", err);
        resolve(null);
      }
    }, (err) => {
        clearTimeout(timeout);
        console.error("Geolocation failed", err);
        resolve(null);
    }, { timeout: 5000, maximumAge: 60000 });
  });
}
