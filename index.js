const chalk = require('chalk');
const nearestColorLib = require('nearest-color');

module.exports = (opts = {}) => {
    const colorMap = opts.colors;

    if (!colorMap || !Object.keys(colorMap).length) {
        throw new Error('Please provide a color map. Look for examples');
    }

    const nearestColor = nearestColorLib.from(Object.keys(colorMap));

    return {
        postcssPlugin: 'postcss-colorfix',

        Once(root, { result }) {
            const analysis = [];
            const warning = chalk.hex('#D46946').bold;
            const error = chalk.hex('#FFFFFF').bgHex('#B5715B');
            const success = chalk.bgHex('#DAE6CF');

            root.walkDecls(/^color|background|fill|border.*/, decl => {
                let value = decl.value;
                const selector = decl.parent.selector;
                if (decl.prop.includes('border')) {
                    const allValues = value.split(' ');
                    const borderTypes = ['solid', 'dashed', 'dotted'];
                    allValues.forEach(val => {
                        if (!borderTypes.includes(val) &&
                        !val.match(/^(\d+).*/)) {
                            value = val;
                        }
                    });
                }

                let correctedColor;

                try {
                    correctedColor = nearestColor(value);
                } catch (e) {
                    // ignore the failure
                }

                if (correctedColor) {
                    console.log(warning(`postcss-colorfix warning:
                            "${selector}" uses ${error(value)} ${decl.prop}.
                            Closest variable is 
                            ${success(colorMap[correctedColor])}`));

                    analysis.push({
                        originalColor: value,
                        correctedColor: correctedColor,
                        correctColorVariable: colorMap[correctedColor],
                        property: decl.prop,
                        selector
                    });
                }
            });
            result.analysis = analysis;
        }
    };
};
module.exports.postcss = true;
