/**
 * Mock Wearable Data Service
 * Simulates realistic wearable device data with time-of-day variations.
 */

const getTimeBasedVariation = () => {
  const hour = new Date().getHours();
  // Morning: lower HR, more steps expected
  // Afternoon: peak activity
  // Night: resting state
  if (hour >= 6 && hour < 12) return { phase: 'morning', hrBase: 68, stepsMultiplier: 0.6, stressBase: 25 };
  if (hour >= 12 && hour < 18) return { phase: 'afternoon', hrBase: 75, stepsMultiplier: 1.0, stressBase: 40 };
  if (hour >= 18 && hour < 22) return { phase: 'evening', hrBase: 72, stepsMultiplier: 0.4, stressBase: 35 };
  return { phase: 'night', hrBase: 60, stepsMultiplier: 0.1, stressBase: 15 };
};

const randomInRange = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

exports.getWearableData = () => {
  const variation = getTimeBasedVariation();
  
  const heartRate = variation.hrBase + randomInRange(-8, 15);
  const steps = Math.floor((randomInRange(3000, 12000)) * variation.stepsMultiplier);
  const sleepHours = parseFloat((randomInRange(50, 90) / 10).toFixed(1));
  const bloodOxygen = randomInRange(95, 100);
  const stressLevel = Math.min(100, variation.stressBase + randomInRange(-10, 20));
  const bodyTemp = parseFloat((36.2 + Math.random() * 0.8).toFixed(1));
  const activeCalories = Math.floor(steps * 0.04 + randomInRange(50, 200));

  return {
    heartRate: {
      current: heartRate,
      resting: variation.hrBase - 5,
      max: heartRate + randomInRange(20, 50),
      unit: 'bpm'
    },
    steps: {
      count: steps,
      goal: 10000,
      distance: parseFloat((steps * 0.0008).toFixed(2)),
      unit: 'km'
    },
    sleep: {
      hours: sleepHours,
      quality: sleepHours >= 7 ? 'Good' : sleepHours >= 5.5 ? 'Fair' : 'Poor',
      deepSleep: parseFloat((sleepHours * randomInRange(20, 35) / 100).toFixed(1)),
      remSleep: parseFloat((sleepHours * randomInRange(15, 25) / 100).toFixed(1))
    },
    bloodOxygen: {
      value: bloodOxygen,
      unit: '%',
      status: bloodOxygen >= 97 ? 'Normal' : 'Low'
    },
    stress: {
      level: stressLevel,
      status: stressLevel < 30 ? 'Relaxed' : stressLevel < 60 ? 'Normal' : 'High'
    },
    bodyTemperature: {
      value: bodyTemp,
      unit: '°C',
      status: bodyTemp <= 37.2 ? 'Normal' : 'Elevated'
    },
    activeCalories,
    lastSynced: new Date().toISOString(),
    deviceName: 'SmartBand Pro X'
  };
};
