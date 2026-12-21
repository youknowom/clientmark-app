import React, { useEffect, useState } from 'react'
import Select from 'react-select'
import Country from 'country-state-city/lib/country'
import State from 'country-state-city/lib/state'

/**
 * Lazy-loads the 8.5 MB city dataset only when a user selects a state,
 * keeping AddLead/AddProject initial chunks ~8 MB lighter.
 */
export function useGeoCities(countryName, stateName) {
  const [cities, setCities] = useState([])

  useEffect(() => {
    let cancelled = false
    if (!countryName || !stateName) {
      setCities([])
      return
    }

    const countryCode = Country.getAllCountries().find((c) => c.name === countryName)?.isoCode || ''
    const stateCode =
      State.getStatesOfCountry(countryCode).find((s) => s.name === stateName)?.isoCode || ''

    if (!countryCode || !stateCode) {
      setCities([])
      return
    }

    import('country-state-city/lib/city')
      .then((mod) => {
        if (cancelled) return
        const City = mod.default || mod
        const list = City.getCitiesOfState(countryCode, stateCode) || []
        setCities(list.map((city) => ({ label: city.name, value: city.name })))
      })
      .catch(() => {
        if (!cancelled) setCities([])
      })

    return () => {
      cancelled = true
    }
  }, [countryName, stateName])

  return cities
}

export function CitySelectField({ country, state, value, onChange }) {
  const options = useGeoCities(country, state)
  return (
    <Select
      options={options}
      value={value ? { label: value, value } : null}
      onChange={(val) => onChange(val?.label || '')}
      className="underline-input select"
      classNamePrefix="lead-select"
      placeholder="Select City"
    />
  )
}
