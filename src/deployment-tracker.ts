import tracer from './tracer';

export const trackDeployment = () => {
  const span = tracer.startSpan ? tracer.startSpan('deployment', {
    tags: {
      'deployment.service': process.env.DD_SERVICE || 'k6-script-validator',
      'deployment.version': process.env.DD_VERSION || '1.0.0',
      'deployment.environment': process.env.DD_ENV || 'shared',
      'deployment.timestamp': new Date().toISOString()
    }
  }) : { finish: () => {} };

  span.finish();
};
