import { useAppData } from '../../hooks';
import { parseFlexStyles, setStyle } from '../../utils';

let apexAvailable = false;
let ReactApexChart;

try {
  ({ default: ReactApexChart } = await import('react-apexcharts'));
  apexAvailable = true;
} catch {
  // ApexCharts not installed
}

const Chart = ({ data }) => {
  if (!apexAvailable) {
    throw new Error("Chart requires react-apexcharts package to be installed");
  }

  const { Options, Posn, Series, Size, ChartType, Event, CSS } = data?.Properties ?? {};

  const { socket } = useAppData();
  const customStyles = parseFlexStyles(CSS)
  const styles = setStyle(data?.Properties);

  const sendEvent = (event, chartConfig) => {
    // ApexCharts reports indices as strings for some click targets; APL
    // arithmetic wants numbers. -1 is ApexCharts' own "no datapoint".
    const num = (v) => (v == null || v === '' || isNaN(v) ? -1 : Number(v));
    const obj = {
      dataPointIndex: num(chartConfig?.dataPointIndex),
      seriesIndex: num(chartConfig?.seriesIndex),
      series: chartConfig?.config?.series,
      xaxis: chartConfig?.config?.xaxis,
      yaxis: chartConfig?.config?.yaxis,
    };

    socket.send(
      JSON.stringify({
        Event: {
          ID: data?.ID,
          EventName: event,
          Info: [JSON.stringify(obj)],
        },
      })
    );
  };

  const options = {
    ...Options,
    chart: {
      ...Options?.chart,
      events: {
        ...(Event?.some((item) => item[0] === 'click') && {
          click: (_chartContext, _event, chartConfig) =>
            sendEvent('click', chartConfig),
        }),
        ...(Event?.some((item) => item[0] === 'legendclick') && {
          legendClick: (_chartContext, seriesIndex, w) =>
            sendEvent('legendclick', { seriesIndex, config: w?.config }),
        }),
      },
    },
  };

  return (
    <div
      id={data.ID}
      style={{
        position: "absolute",
        top: Posn && Posn[0],
        left: Posn && Posn[1],
        ...styles,
        ...customStyles,
      }}
    >
      <ReactApexChart
        // Changing type on a live ApexCharts instance crashes inside its
        // update path; keying by type remounts instead.
        key={ChartType || 'line'}
        options={options}
        width={Size && Size[1]}
        height={Size && Size[0]}
        type={ChartType}
        series={Series}
      />
    </div>
  );
};

export default Chart;
