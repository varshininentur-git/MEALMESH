((root) => {
  const summarize = (records, volunteers = [], now = Date.now()) => {
    const donations = Array.isArray(records) ? records : [];
    const delivered = donations.filter((d) => d.status === 'Delivered');
    const nonCancelled = donations.filter((d) => d.status !== 'Cancelled');
    const available = donations.filter((d) => d.status === 'Available' && Number(d.pickupEnd) > now);
    const inHandoff = donations.filter((d) => d.status === 'Accepted' || d.status === 'Picked Up');
    const meals = delivered.reduce((sum, d) => sum + (Number.isFinite(Number(d.servings)) ? Number(d.servings) : 0), 0);
    const donors = new Set(donations.map((d) => String(d.donor || '').trim()).filter(Boolean));
    return {
      mealsRescued: meals,
      completedDeliveries: delivered.length,
      activeDonations: available.length,
      inHandoff: inHandoff.length,
      donorsRepresented: donors.size,
      activeVolunteers: (Array.isArray(volunteers) ? volunteers : []).filter((v) => v && v.available === true).length,
      successRate: nonCancelled.length ? Math.round(delivered.length / nonCancelled.length * 100) : null,
    };
  };
  const monthly = (records, count = 6, now = new Date()) => {
    const out = [];
    for (let offset = count - 1; offset >= 0; offset--) {
      const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const items = (Array.isArray(records) ? records : []).filter((d) => {
        if (d.status !== 'Delivered' || !d.completedAt) return false;
        const done = new Date(d.completedAt);
        return `${done.getFullYear()}-${String(done.getMonth() + 1).padStart(2, '0')}` === key;
      });
      out.push({ label: date.toLocaleString(undefined, { month: 'short' }), servings: items.reduce((sum, d) => sum + (Number(d.servings) || 0), 0), count: items.length });
    }
    return out;
  };
  const validateDonation = (input, now = Date.now()) => {
    const name = String(input.name || '').trim();
    const donor = String(input.donor || '').trim();
    const address = String(input.address || '').trim();
    const servings = Number(input.servings);
    const deadline = Number(input.pickupEnd);
    const lat = input.latitude === '' || input.latitude == null ? null : Number(input.latitude);
    const lng = input.longitude === '' || input.longitude == null ? null : Number(input.longitude);
    return {
      fName: name ? '' : 'Enter a food name.',
      fDonor: donor ? '' : 'Enter the donor or organization name.',
      fServings: Number.isInteger(servings) && servings > 0 && servings <= 1000 ? '' : 'Enter a whole number of servings from 1 to 1000.',
      fTime: Number.isFinite(deadline) && deadline > now ? '' : 'Choose a valid pickup deadline in the future.',
      fAddress: address ? '' : 'Enter the pickup address.',
      fLocation: (lat === null && lng === null) || (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) ? '' : 'Enter both valid coordinates or leave both blank.',
    };
  };
  root.MealMeshMetrics = Object.freeze({ summarize, monthly, validateDonation });
})(globalThis);
