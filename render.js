export const canvas = document.getElementById('tetris-canvas');
export const context = canvas.getContext('2d');

export const scale = 30;
export function initCanvas(width, height) {
    canvas.width = width * scale;
    canvas.height = height * scale;
}

export function drawMatrix(matrix, offset, colors, colorIndex = null) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !==0) {
                context.fillStyle = colors[colorIndex || value];
                context.fillRect((x + offset.x) * scale,
                        (y + offset.y) * scale,
                        scale, scale);
            }
        });
    });
}

export function clearCanvas() {
    context.fillStyle = '#000';
    context.fillRect(0, 0, canvas.width, canvas.height);
}
