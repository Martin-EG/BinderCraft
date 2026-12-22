import axe from 'axe-core';

export const getAxeViolations = async (container: Element): Promise<string[]> => {
  const { violations } = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  });
  return violations.map(({ help, id }) => `${id}: ${help}`);
};
