import React, { useState, useEffect, useMemo } from 'react';
import { Clinic, AppStage, ProvisionalDiagnosisResult } from '../types';
import { fetchClinics } from '../services/clinicService';
import { fetchAvailableSlots } from '../services/appointmentService';
import LoadingSpinner from './LoadingSpinner';
import { Icons } from '../constants';

interface ClinicSelectionStageProps {
  provisionalDiagnosis: ProvisionalDiagnosisResult | null;
  onClinicSelected: (clinic: Clinic) => void;
  onBack: () => void;
}

const ClinicCard: React.FC<{
  clinic: Clinic;
  onSelect: () => void;
  slots: string[];
  isLoadingSlots: boolean;
}> = ({ clinic, onSelect, slots, isLoadingSlots }) => {
  const isTopRated = clinic.rating >= 4.7;
  const isFastService = parseFloat(clinic.waitTime) <= 10;

  return (
    <div className="bg-white p-5 rounded-lg shadow-lg hover:shadow-xl transition-shadow cursor-pointer border border-transparent hover:border-blue-500 flex flex-col h-full">
      <div className="flex-grow">
        <h3 className="text-xl font-semibold text-blue-700 mb-1">{clinic.name}</h3>
        
        <div className="flex items-center gap-2 mb-2 flex-wrap min-h-[22px]">
          {isTopRated && (
            <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-2 py-0.5 rounded-full border border-amber-200">
              ⭐ Top Rated
            </span>
          )}
          {isFastService && (
            <span className="bg-cyan-100 text-cyan-800 text-xs font-semibold px-2 py-0.5 rounded-full border border-cyan-200">
              ⚡ Fast Service
            </span>
          )}
        </div>

        <p className="text-sm text-slate-600 mb-1">{clinic.address}</p>
        <p className="text-sm text-slate-600 mb-3">
          Specialty: <span className="font-medium">{clinic.specialty}</span>
        </p>

        {(clinic.doctorName || clinic.clinicLicense) && (
          <div className="text-sm text-slate-600 mb-3 pt-3 border-t border-slate-200">
            {clinic.doctorName && <p className="font-semibold text-slate-800">{clinic.doctorName}</p>}
            {clinic.clinicLicense && <p className="text-xs text-slate-500">License: {clinic.clinicLicense}</p>}
          </div>
        )}

        <div className="flex justify-between text-sm text-slate-600 mb-3">
          <span>Distance: {clinic.distance}</span>
          <span>Wait Time: {clinic.waitTime}</span>
          <span>Rating: {clinic.rating}/5 ✨</span>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-200">
          <h4 className="text-xs font-semibold text-slate-500 mb-2 uppercase">Today's Availability</h4>
          {isLoadingSlots ? (
            <p className="text-xs text-slate-500 animate-pulse">Loading slots...</p>
          ) : slots.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {slots.slice(0, 3).map(slot => (
                <span key={slot} className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded-full">
                  {slot}
                </span>
              ))}
              {slots.length > 3 && (
                <span className="bg-slate-100 text-slate-600 text-xs font-medium px-2 py-1 rounded-full">
                  +{slots.length - 3} more
                </span>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No appointments available today.</p>
          )}
        </div>
      </div>
      <button
        onClick={onSelect}
        className="w-full mt-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-200 transform hover:scale-[1.02]"
      >
        Select Clinic
      </button>
    </div>
  );
};

const ClinicSelectionStage: React.FC<ClinicSelectionStageProps> = ({ provisionalDiagnosis, onClinicSelected, onBack }) => {
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [availableSlots, setAvailableSlots] = useState<Record<string, string[]>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingSlots, setIsLoadingSlots] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortBy, setSortBy] = useState<'distance' | 'waitTime' | 'rating'>('distance');

  useEffect(() => {
    const loadClinicsAndSlots = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const fetchedClinics = await fetchClinics(provisionalDiagnosis?.condition || null);
        setClinics(fetchedClinics);
        
        // After getting clinics, fetch slots for each one
        setIsLoadingSlots(true);
        const slotPromises = fetchedClinics.map(clinic => 
          fetchAvailableSlots(clinic.id).then(slots => ({ clinicId: clinic.id, slots }))
        );
        const allSlotsResults = await Promise.all(slotPromises);
        
        const slotsMap = allSlotsResults.reduce((acc, result) => {
          acc[result.clinicId] = result.slots;
          return acc;
        }, {} as Record<string, string[]>);
        
        setAvailableSlots(slotsMap);
      } catch (err) {
        setError("Could not load clinic information. Please try again later.");
        console.error(err);
      }
      setIsLoading(false);
      setIsLoadingSlots(false);
    };
    loadClinicsAndSlots();
  }, [provisionalDiagnosis]);


  const filteredAndSortedClinics = useMemo(() => {
    return clinics
      .filter(clinic => clinic.name.toLowerCase().includes(searchTerm.toLowerCase()) || clinic.specialty.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => {
        if (sortBy === 'distance') return parseFloat(a.distance) - parseFloat(b.distance);
        if (sortBy === 'waitTime') return parseFloat(a.waitTime) - parseFloat(b.waitTime);
        if (sortBy === 'rating') return b.rating - a.rating;
        return 0;
      });
  }, [clinics, searchTerm, sortBy]);

  return (
    <div className="bg-white p-6 md:p-8 rounded-xl shadow-2xl w-full max-w-4xl mx-auto">
      <button onClick={onBack} className="mb-4 text-blue-600 hover:text-blue-800 text-sm">&larr; Back to Symptoms</button>
      <h2 className="text-2xl font-semibold text-slate-700 mb-3 text-center">Find a Clinic</h2>
      {provisionalDiagnosis?.condition && (
        <p className="text-center text-slate-600 mb-1">
          Based on your symptoms, we think it might be related to: <strong className="text-blue-600">{provisionalDiagnosis.condition}</strong>.
        </p>
      )}
      <p className="text-center text-sm text-slate-600 mb-6">
          Please choose a clinic for consultation. This is a provisional assessment and a doctor's consultation is important.
      </p>

      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-grow">
          <input
            type="text"
            placeholder="Search by name or specialty..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-3 pl-10 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <Icons.Search className="w-5 h-5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'distance' | 'waitTime' | 'rating')}
          className="p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
        >
          <option value="distance">Sort by Distance</option>
          <option value="waitTime">Sort by Wait Time</option>
          <option value="rating">Sort by Rating</option>
        </select>
      </div>

      {isLoading && <LoadingSpinner text="Finding suitable clinics..." />}
      {error && <p className="text-red-500 text-center">{error}</p>}
      
      {!isLoading && !error && filteredAndSortedClinics.length === 0 && (
        <p className="text-slate-600 text-center py-8">No clinics match your criteria or current provisional assessment. Try adjusting your search or check back later.</p>
      )}

      {!isLoading && !error && filteredAndSortedClinics.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSortedClinics.map(clinic => (
            <ClinicCard 
              key={clinic.id} 
              clinic={clinic} 
              onSelect={() => onClinicSelected(clinic)} 
              slots={availableSlots[clinic.id] || []}
              isLoadingSlots={isLoadingSlots}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ClinicSelectionStage;
