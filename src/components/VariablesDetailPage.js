import React from 'react';

export function VariablesDetailPage({ onNavigate, theme }) {
  const isDark = theme === 'dark';

  const sections = [
    {
      title: '2.1 Oil Production Terms',
      variables: [
        { symbol: 'N', units: 'STB', description: 'Initial oil in place' },
        { symbol: 'Np', units: 'STB', description: 'Cumulative oil produced' }
      ]
    },
    {
      title: '2.2 Fluid Production Terms',
      variables: [
        { symbol: 'Gp', units: 'scf', description: 'Cumulative gas produced' },
        { symbol: 'Wp', units: 'STB', description: 'Cumulative water produced' }
      ]
    },
    {
      title: '2.3 Gas-Oil Relationship',
      variables: [
        { symbol: 'Rp', units: 'scf/STB', description: 'Producing gas-oil ratio' },
        { symbol: 'Rs', units: 'scf/STB', description: 'Solution gas-oil ratio at reservoir conditions' },
        { symbol: 'Rsi', units: 'scf/STB', description: 'Initial solution gas-oil ratio' }
      ]
    },
    {
      title: '2.4 Formation Volume Factors',
      variables: [
        { symbol: 'Bo', units: 'bbl/STB', description: 'Oil formation volume factor' },
        { symbol: 'Boi', units: 'bbl/STB', description: 'Initial oil formation volume factor' },
        { symbol: 'Bg', units: 'bbl/scf', description: 'Gas formation volume factor' },
        { symbol: 'Bgi', units: 'bbl/scf', description: 'Initial gas formation volume factor' },
        { symbol: 'Bg(sc)', units: 'bbl/scf', description: 'Gas injected Formation Volume Factor' },
        { symbol: 'Bw', units: 'bbl/STB', description: 'Water formation volume factor' },
        { symbol: 'Bw(sc)', units: 'bbl/STB', description: 'Water injected Formation volume factor' }
      ]
    },
    {
      title: '2.5 Injection & Influx Terms',
      variables: [
        { symbol: 'We', units: 'bbl', description: 'Cumulative water influx' },
        { symbol: 'Wi(sc)', units: 'STB', description: 'Water injected Volume' },
        { symbol: 'Wp', units: 'STB', description: 'Water Produced' },
        { symbol: 'Gi(sc)', units: 'SCF', description: 'Gas Injected Volume' }
      ]
    },
    {
      title: '2.6 Reservoir Properties',
      variables: [
        { symbol: 'm', units: 'bbl/bbl (dimensionless)', description: 'Ratio of gas cap gas volume to oil volume' },
        { symbol: 'Swi', units: 'fraction (dimensionless)', description: 'Initial water saturation' }
      ]
    },
    {
      title: '2.7 Compressibility Terms',
      variables: [
        { symbol: 'cf', units: '1/psi', description: 'Formation compressibility' },
        { symbol: 'cw', units: '1/psi', description: 'Water compressibility' }
      ]
    },
    {
      title: '2.8 Pressure Term',
      variables: [
        { symbol: 'Δp', units: 'psi', description: 'Change in reservoir pressure' }
      ]
    },
    {
      title: '2.9 Drive Index',
      variables: [
        { symbol: 'DDI', units: 'unitless', description: 'depletion -drive index' },
        { symbol: 'SDI', units: 'unitless', description: 'Segregation (gas-cap)-drive index' },
        { symbol: 'WDI', units: 'unitless', description: 'Water drive index' },
        { symbol: 'EDI', units: 'unitless', description: 'Expansion (rock and liquid)-drive index' }
      ]
    }
  ];

  return (
    <div className={`min-h-screen relative overflow-hidden transition-all duration-700 ${
      isDark
        ? 'bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900'
        : 'bg-gradient-to-br from-blue-100 via-slate-50 to-rose-100'
    }`}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-20 left-10 w-80 h-80 rounded-full blur-3xl transition-all duration-1000 ${
          isDark ? 'bg-blue-500 opacity-20' : 'bg-blue-400 opacity-30'
        }`}></div>
        <div className={`absolute bottom-20 right-10 w-80 h-80 rounded-full blur-3xl transition-all duration-1000 ${
          isDark ? 'bg-rose-500 opacity-20' : 'bg-rose-400 opacity-30'
        }`}></div>
      </div>

      <div className="relative min-h-screen p-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-block">
              <div className="h-1 w-20 bg-gradient-to-r from-rose-500 to-blue-500 mx-auto mb-4 rounded-full shadow-lg"></div>
            </div>
            <h1 className={`text-3xl font-bold transition-colors duration-700 ${
              isDark ? 'text-white drop-shadow-lg' : 'text-slate-900'
            }`}>
              PART 1 — Symbols & Variables Reference
            </h1>
          </div>

          <div className="space-y-6">
            {sections.map((section, idx) => (
              <div key={idx} className={`transition-all duration-700 ${
                isDark
                  ? 'bg-slate-800/50 border-slate-700'
                  : 'bg-white/90 border-blue-200 shadow-lg'
              } backdrop-blur-md border-2 rounded-xl p-6`}>
                <h2 className={`text-lg font-bold mb-4 transition-colors duration-700 ${
                  isDark ? 'text-blue-400' : 'text-blue-700'
                }`}>
                  {section.title}
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className={`${isDark ? 'bg-blue-900' : 'bg-blue-600'} text-white`}>
                        <th className="px-4 py-3 text-left font-semibold">Symbol</th>
                        <th className="px-4 py-3 text-left font-semibold">Units</th>
                        <th className="px-4 py-3 text-left font-semibold">Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {section.variables.map((variable, vIdx) => (
                        <tr key={vIdx} className={`border-b ${
                          isDark
                            ? 'border-slate-700 hover:bg-slate-700/30'
                            : 'border-gray-200 hover:bg-blue-50'
                        } transition-colors`}>
                          <td className={`px-4 py-3 font-mono font-semibold ${
                            isDark ? 'text-rose-400' : 'text-rose-700'
                          }`}>
                            {variable.symbol}
                          </td>
                          <td className={`px-4 py-3 ${
                            isDark ? 'text-gray-300' : 'text-gray-700'
                          }`}>
                            {variable.units}
                          </td>
                          <td className={`px-4 py-3 ${
                            isDark ? 'text-gray-300' : 'text-gray-700'
                          }`}>
                            {variable.description}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center mt-8">
            <button
              onClick={() => onNavigate('concepts')}
              className={`group px-10 py-3 rounded-xl transition-all duration-300 shadow-xl font-semibold flex items-center gap-2 ${
                isDark
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/30'
                  : 'bg-blue-500 hover:bg-blue-600 text-white shadow-blue-400/30'
              }`}
            >
              <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Concepts
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}